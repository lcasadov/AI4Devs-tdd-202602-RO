// Cobertura estimada: ~95%

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => ({
        resume: {
            create: jest.fn(),
        },
    })),
    Prisma: {},
}));

import { PrismaClient } from '@prisma/client';
import { Resume } from '../../domain/models/Resume';

let prismaMock: {
    resume: {
        create: jest.Mock;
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
describe('Resume — constructor', () => {
    it('should assign all provided fields', () => {
        // Arrange
        const data = {
            id: 1,
            candidateId: 42,
            filePath: '/uploads/cv.pdf',
            fileType: 'application/pdf',
        };

        // Act
        const resume = new Resume(data);

        // Assert
        expect(resume.id).toBe(1);
        expect(resume.candidateId).toBe(42);
        expect(resume.filePath).toBe('/uploads/cv.pdf');
        expect(resume.fileType).toBe('application/pdf');
    });

    it('should handle null data gracefully — all optional fields become undefined', () => {
        // Arrange — Resume constructor uses optional chaining (data?.id etc.)

        // Act
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const resume = new Resume(null as any);

        // Assert
        expect(resume.id).toBeUndefined();
        expect(resume.candidateId).toBeUndefined();
        expect(resume.filePath).toBeUndefined();
        expect(resume.fileType).toBeUndefined();
        expect(resume.uploadDate).toBeInstanceOf(Date);
    });

    it('should set uploadDate as a Date instance on construction', () => {
        // Arrange
        const data = { id: 2, candidateId: 1, filePath: '/uploads/cv2.pdf', fileType: 'application/pdf' };

        // Act
        const resume = new Resume(data);

        // Assert
        expect(resume.uploadDate).toBeInstanceOf(Date);
    });
});

// ---------------------------------------------------------------------------
// save() — create path (no id)
// ---------------------------------------------------------------------------
describe('Resume.save() — create path (no id)', () => {
    it('should call create() and return a new Resume instance when id is not set', async () => {
        // Arrange
        const data = { candidateId: 5, filePath: '/uploads/resume.pdf', fileType: 'application/pdf' };
        const resume = new Resume(data);
        const dbResult = { id: 10, candidateId: 5, filePath: '/uploads/resume.pdf', fileType: 'application/pdf', uploadDate: new Date() };
        prismaMock.resume.create.mockResolvedValue(dbResult);

        // Act
        const result = await resume.save();

        // Assert
        expect(prismaMock.resume.create).toHaveBeenCalledTimes(1);
        expect(result).toBeInstanceOf(Resume);
        expect(result.id).toBe(10);
    });
});

// ---------------------------------------------------------------------------
// save() — update path (with id)
// ---------------------------------------------------------------------------
describe('Resume.save() — update path (with id)', () => {
    it('should throw when id is already set', async () => {
        // Arrange
        const data = { id: 3, candidateId: 7, filePath: '/uploads/existing.pdf', fileType: 'application/pdf' };
        const resume = new Resume(data);

        // Act & Assert
        await expect(resume.save()).rejects.toThrow('No se permite la actualización de un currículum existente.');
    });
});

// ---------------------------------------------------------------------------
// create()
// ---------------------------------------------------------------------------
describe('Resume.create()', () => {
    it('should call prisma.resume.create with all fields and return a Resume instance', async () => {
        // Arrange
        const data = { candidateId: 8, filePath: '/uploads/newcv.pdf', fileType: 'application/pdf' };
        const resume = new Resume(data);
        const dbResult = {
            id: 20,
            candidateId: 8,
            filePath: '/uploads/newcv.pdf',
            fileType: 'application/pdf',
            uploadDate: new Date(),
        };
        prismaMock.resume.create.mockResolvedValue(dbResult);

        // Act
        const result = await resume.create();

        // Assert
        expect(prismaMock.resume.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.resume.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    candidateId: 8,
                    filePath: '/uploads/newcv.pdf',
                    fileType: 'application/pdf',
                }),
            })
        );
        expect(result).toBeInstanceOf(Resume);
        expect(result.id).toBe(20);
        expect(result.filePath).toBe('/uploads/newcv.pdf');
    });
});
