// Cobertura estimada: ~95%

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => ({
        workExperience: {
            create: jest.fn(),
            update: jest.fn(),
        },
    })),
    Prisma: {},
}));

import { PrismaClient } from '@prisma/client';
import { WorkExperience } from '../../domain/models/WorkExperience';

let prismaMock: {
    workExperience: {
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
describe('WorkExperience — constructor', () => {
    it('should assign all provided fields', () => {
        // Arrange
        const data = {
            id: 1,
            company: 'Acme Corp',
            position: 'Software Engineer',
            description: 'Built services',
            startDate: '2019-07-01',
            endDate: '2022-12-31',
            candidateId: 10,
        };

        // Act
        const exp = new WorkExperience(data);

        // Assert
        expect(exp.id).toBe(1);
        expect(exp.company).toBe('Acme Corp');
        expect(exp.position).toBe('Software Engineer');
        expect(exp.description).toBe('Built services');
        expect(exp.startDate).toEqual(new Date('2019-07-01'));
        expect(exp.endDate).toEqual(new Date('2022-12-31'));
        expect(exp.candidateId).toBe(10);
    });

    it('should set endDate to undefined when endDate is not provided', () => {
        // Arrange
        const data = { company: 'Corp B', position: 'Dev', startDate: '2021-01-01' };

        // Act
        const exp = new WorkExperience(data);

        // Assert
        expect(exp.endDate).toBeUndefined();
    });

    it('should set description to undefined when description is not provided', () => {
        // Arrange
        const data = { company: 'Corp C', position: 'Manager', startDate: '2020-06-01' };

        // Act
        const exp = new WorkExperience(data);

        // Assert
        expect(exp.description).toBeUndefined();
    });

    it('should convert startDate string to a Date object', () => {
        // Arrange
        const data = { company: 'Corp D', position: 'Analyst', startDate: '2018-03-01' };

        // Act
        const exp = new WorkExperience(data);

        // Assert
        expect(exp.startDate).toBeInstanceOf(Date);
    });
});

// ---------------------------------------------------------------------------
// save() — create (no id)
// ---------------------------------------------------------------------------
describe('WorkExperience.save() — create path (no id)', () => {
    it('should call prisma.workExperience.create with correct data when no id is set', async () => {
        // Arrange
        const data = { company: 'Acme', position: 'Dev', startDate: '2019-01-01', candidateId: 5 };
        const exp = new WorkExperience(data);
        const dbResult = { id: 20, ...data };
        prismaMock.workExperience.create.mockResolvedValue(dbResult);

        // Act
        const result = await exp.save();

        // Assert
        expect(prismaMock.workExperience.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.workExperience.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ company: 'Acme', position: 'Dev', candidateId: 5 }),
            })
        );
        expect(result).toEqual(dbResult);
    });

    it('should not include candidateId in data when candidateId is undefined', async () => {
        // Arrange
        const data = { company: 'Startup', position: 'CTO', startDate: '2022-01-01' };
        const exp = new WorkExperience(data);
        prismaMock.workExperience.create.mockResolvedValue({ id: 21 });

        // Act
        await exp.save();

        // Assert
        const callData = prismaMock.workExperience.create.mock.calls[0][0].data;
        expect(callData.candidateId).toBeUndefined();
    });
});

// ---------------------------------------------------------------------------
// save() — update (with id)
// ---------------------------------------------------------------------------
describe('WorkExperience.save() — update path (with id)', () => {
    it('should call prisma.workExperience.update with where:{id} when id is set', async () => {
        // Arrange
        const data = { company: 'BigCo', position: 'Lead', startDate: '2018-01-01', candidateId: 7 };
        const exp = new WorkExperience({ id: 8, ...data });
        const dbResult = { id: 8, ...data };
        prismaMock.workExperience.update.mockResolvedValue(dbResult);

        // Act
        const result = await exp.save();

        // Assert
        expect(prismaMock.workExperience.update).toHaveBeenCalledTimes(1);
        expect(prismaMock.workExperience.update).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: 8 } })
        );
        expect(result).toEqual(dbResult);
    });

    it('should include candidateId in update data when candidateId is defined', async () => {
        // Arrange
        const data = { company: 'MegaCorp', position: 'VP', startDate: '2016-01-01', candidateId: 12 };
        const exp = new WorkExperience({ id: 9, ...data });
        prismaMock.workExperience.update.mockResolvedValue({ id: 9 });

        // Act
        await exp.save();

        // Assert
        const callData = prismaMock.workExperience.update.mock.calls[0][0].data;
        expect(callData.candidateId).toBe(12);
    });
});
