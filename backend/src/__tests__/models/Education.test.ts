// Cobertura estimada: ~95%

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => ({
        education: {
            create: jest.fn(),
            update: jest.fn(),
        },
    })),
    Prisma: {},
}));

import { PrismaClient } from '@prisma/client';
import { Education } from '../../domain/models/Education';

let prismaMock: {
    education: {
        create: jest.Mock;
        update: jest.Mock;
    };
};

beforeAll(() => {
    prismaMock = (PrismaClient as jest.Mock).mock.results[0].value;
});

beforeEach(() => {
    jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// constructor
// ---------------------------------------------------------------------------
describe('Education — constructor', () => {
    it('should assign all provided fields', () => {
        // Arrange
        const data = {
            id: 1,
            institution: 'MIT',
            title: 'BSc Computer Science',
            startDate: '2015-09-01',
            endDate: '2019-06-30',
            candidateId: 42,
        };

        // Act
        const edu = new Education(data);

        // Assert
        expect(edu.id).toBe(1);
        expect(edu.institution).toBe('MIT');
        expect(edu.title).toBe('BSc Computer Science');
        expect(edu.startDate).toEqual(new Date('2015-09-01'));
        expect(edu.endDate).toEqual(new Date('2019-06-30'));
        expect(edu.candidateId).toBe(42);
    });

    it('should set endDate to undefined when endDate is not provided', () => {
        // Arrange
        const data = { institution: 'Harvard', title: 'BA Economics', startDate: '2010-09-01' };

        // Act
        const edu = new Education(data);

        // Assert
        expect(edu.endDate).toBeUndefined();
    });

    it('should convert startDate string to a Date object', () => {
        // Arrange
        const data = { institution: 'Stanford', title: 'MBA', startDate: '2015-09-01' };

        // Act
        const edu = new Education(data);

        // Assert
        expect(edu.startDate).toBeInstanceOf(Date);
    });
});

// ---------------------------------------------------------------------------
// save() — create (no id)
// ---------------------------------------------------------------------------
describe('Education.save() — create path (no id)', () => {
    it('should call prisma.education.create with correct data when no id is set', async () => {
        // Arrange
        const data = { institution: 'MIT', title: 'BSc', startDate: '2015-09-01', candidateId: 1 };
        const edu = new Education(data);
        const dbResult = { id: 10, ...data };
        prismaMock.education.create.mockResolvedValue(dbResult);

        // Act
        const result = await edu.save();

        // Assert
        expect(prismaMock.education.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ institution: 'MIT', title: 'BSc', candidateId: 1 }),
            })
        );
        expect(result).toEqual(dbResult);
    });

    it('should not include candidateId in data when candidateId is undefined', async () => {
        // Arrange
        const data = { institution: 'Oxford', title: 'PhD', startDate: '2020-09-01' };
        const edu = new Education(data);
        prismaMock.education.create.mockResolvedValue({ id: 11 });

        // Act
        await edu.save();

        // Assert
        const callData = prismaMock.education.create.mock.calls[0][0].data;
        expect(callData.candidateId).toBeUndefined();
    });
});

// ---------------------------------------------------------------------------
// save() — update (with id)
// ---------------------------------------------------------------------------
describe('Education.save() — update path (with id)', () => {
    it('should call prisma.education.update with where:{id} when id is set', async () => {
        // Arrange
        const data = { institution: 'Yale', title: 'MSc', startDate: '2017-09-01', candidateId: 2 };
        const edu = new Education({ id: 5, ...data });
        const dbResult = { id: 5, ...data };
        prismaMock.education.update.mockResolvedValue(dbResult);

        // Act
        const result = await edu.save();

        // Assert
        expect(prismaMock.education.update).toHaveBeenCalledTimes(1);
        expect(prismaMock.education.update).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: 5 } })
        );
        expect(result).toEqual(dbResult);
    });

    it('should include candidateId in update data when candidateId is defined', async () => {
        // Arrange
        const data = { institution: 'Brown', title: 'BA', startDate: '2018-09-01', candidateId: 3 };
        const edu = new Education({ id: 6, ...data });
        prismaMock.education.update.mockResolvedValue({ id: 6 });

        // Act
        await edu.save();

        // Assert
        const callData = prismaMock.education.update.mock.calls[0][0].data;
        expect(callData.candidateId).toBe(3);
    });
});
