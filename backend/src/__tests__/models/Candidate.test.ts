// Cobertura estimada: ~95%

jest.mock('@prisma/client', () => {
    // Object.setPrototypeOf is required to fix the TypeScript+Error subclass prototype
    // chain when ts-jest transpiles to ES5 — without it, instanceof fails.
    class PrismaClientInitializationError extends Error {
        constructor(message?: string) {
            super(message);
            this.name = 'PrismaClientInitializationError';
            Object.setPrototypeOf(this, PrismaClientInitializationError.prototype);
        }
    }
    return {
        PrismaClient: jest.fn(() => ({
            candidate: {
                create: jest.fn(),
                update: jest.fn(),
                findUnique: jest.fn(),
            },
        })),
        Prisma: { PrismaClientInitializationError },
    };
});

// Models that Candidate imports also call `new PrismaClient()` at module level.
// Mock them to prevent the import-time construction from polluting our mock instance array.
jest.mock('../../domain/models/Education');
jest.mock('../../domain/models/WorkExperience');
jest.mock('../../domain/models/Resume');

import { PrismaClient, Prisma } from '@prisma/client';
import { Candidate } from '../../domain/models/Candidate';

let prismaMock: {
    candidate: {
        create: jest.Mock;
        update: jest.Mock;
        findUnique: jest.Mock;
    };
};

beforeAll(() => {
    // The first PrismaClient construction happens when Candidate.ts is imported.
    prismaMock = (PrismaClient as jest.Mock).mock.results[0].value;
});

beforeEach(() => {
    jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// constructor
// ---------------------------------------------------------------------------
describe('Candidate — constructor', () => {
    it('should assign all scalar fields from data', () => {
        // Arrange
        const data = {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '+1 555-0001',
            address: '1 Main St',
        };

        // Act
        const candidate = new Candidate(data);

        // Assert
        expect(candidate.id).toBe(1);
        expect(candidate.firstName).toBe('John');
        expect(candidate.lastName).toBe('Doe');
        expect(candidate.email).toBe('john@example.com');
        expect(candidate.phone).toBe('+1 555-0001');
        expect(candidate.address).toBe('1 Main St');
    });

    it('should default education to empty array when not provided', () => {
        // Arrange
        const data = { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' };

        // Act
        const candidate = new Candidate(data);

        // Assert
        expect(candidate.education).toEqual([]);
    });

    it('should default workExperience to empty array when not provided', () => {
        // Arrange
        const data = { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' };

        // Act
        const candidate = new Candidate(data);

        // Assert
        expect(candidate.workExperience).toEqual([]);
    });

    it('should default resumes to empty array when not provided', () => {
        // Arrange
        const data = { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' };

        // Act
        const candidate = new Candidate(data);

        // Assert
        expect(candidate.resumes).toEqual([]);
    });

    it('should assign education, workExperience and resumes when provided', () => {
        // Arrange
        const edu = { institution: 'MIT', title: 'BSc', startDate: new Date() };
        const exp = { company: 'Acme', position: 'Dev', startDate: new Date() };
        const res = { filePath: '/cv.pdf', fileType: 'application/pdf' };
        const data = {
            firstName: 'Alice',
            lastName: 'Wonder',
            email: 'alice@example.com',
            education: [edu],
            workExperience: [exp],
            resumes: [res],
        };

        // Act
        const candidate = new Candidate(data);

        // Assert
        expect(candidate.education).toHaveLength(1);
        expect(candidate.workExperience).toHaveLength(1);
        expect(candidate.resumes).toHaveLength(1);
    });
});

// ---------------------------------------------------------------------------
// save() — create (no id)
// ---------------------------------------------------------------------------
describe('Candidate.save() — create path (no id)', () => {
    it('should call prisma.candidate.create with basic fields', async () => {
        // Arrange
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        const dbResult = { id: 1, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' };
        prismaMock.candidate.create.mockResolvedValue(dbResult);

        // Act
        const result = await candidate.save();

        // Assert
        expect(prismaMock.candidate.create).toHaveBeenCalledTimes(1);
        expect(prismaMock.candidate.create).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ firstName: 'John', email: 'j@ex.com' }) })
        );
        expect(result).toEqual(dbResult);
    });

    it('should include phone and address in create data when they are defined', async () => {
        // Arrange
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com', phone: '+1 555-0001', address: '1 Main St' });
        prismaMock.candidate.create.mockResolvedValue({ id: 99 });

        // Act
        await candidate.save();

        // Assert
        const callData = prismaMock.candidate.create.mock.calls[0][0].data;
        expect(callData.phone).toBe('+1 555-0001');
        expect(callData.address).toBe('1 Main St');
    });

    it('should include education create block when education array is non-empty', async () => {
        // Arrange
        const eduData = { institution: 'MIT', title: 'BSc', startDate: new Date('2015-09-01'), endDate: undefined };
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com', education: [eduData] });
        prismaMock.candidate.create.mockResolvedValue({ id: 2 });

        // Act
        await candidate.save();

        // Assert
        const callData = prismaMock.candidate.create.mock.calls[0][0].data;
        expect(callData.educations).toBeDefined();
        expect(callData.educations.create).toHaveLength(1);
        expect(callData.educations.create[0].institution).toBe('MIT');
    });

    it('should include workExperiences create block when workExperience array is non-empty', async () => {
        // Arrange
        const expData = { company: 'Acme', position: 'Dev', description: 'stuff', startDate: new Date('2019-01-01'), endDate: undefined };
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com', workExperience: [expData] });
        prismaMock.candidate.create.mockResolvedValue({ id: 3 });

        // Act
        await candidate.save();

        // Assert
        const callData = prismaMock.candidate.create.mock.calls[0][0].data;
        expect(callData.workExperiences).toBeDefined();
        expect(callData.workExperiences.create).toHaveLength(1);
        expect(callData.workExperiences.create[0].company).toBe('Acme');
    });

    it('should include resumes create block when resumes array is non-empty', async () => {
        // Arrange
        const resumeData = { filePath: '/cv.pdf', fileType: 'application/pdf' };
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com', resumes: [resumeData] });
        prismaMock.candidate.create.mockResolvedValue({ id: 4 });

        // Act
        await candidate.save();

        // Assert
        const callData = prismaMock.candidate.create.mock.calls[0][0].data;
        expect(callData.resumes).toBeDefined();
        expect(callData.resumes.create).toHaveLength(1);
        expect(callData.resumes.create[0].filePath).toBe('/cv.pdf');
    });

    it('should throw connection error when PrismaClientInitializationError occurs on create', async () => {
        // Arrange
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const initError = new (Prisma.PrismaClientInitializationError as any)('connection refused');
        prismaMock.candidate.create.mockRejectedValue(initError);

        // Act & Assert
        await expect(candidate.save()).rejects.toThrow(
            'No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución.'
        );
    });

    it('should rethrow generic error as-is when create fails with non-init error', async () => {
        // Arrange
        const candidate = new Candidate({ firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        const genericError = new Error('Some unexpected DB error');
        prismaMock.candidate.create.mockRejectedValue(genericError);

        // Act & Assert
        await expect(candidate.save()).rejects.toThrow('Some unexpected DB error');
    });
});

// ---------------------------------------------------------------------------
// save() — update (with id)
// ---------------------------------------------------------------------------
describe('Candidate.save() — update path (with id)', () => {
    it('should call prisma.candidate.update with where:{id} when candidate has an id', async () => {
        // Arrange
        const candidate = new Candidate({ id: 5, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        const dbResult = { id: 5, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' };
        prismaMock.candidate.update.mockResolvedValue(dbResult);

        // Act
        const result = await candidate.save();

        // Assert
        expect(prismaMock.candidate.update).toHaveBeenCalledTimes(1);
        expect(prismaMock.candidate.update).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: 5 } })
        );
        expect(result).toEqual(dbResult);
    });

    it('should throw connection error when PrismaClientInitializationError occurs on update', async () => {
        // Arrange
        const candidate = new Candidate({ id: 6, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const initError = new (Prisma.PrismaClientInitializationError as any)('host not found');
        prismaMock.candidate.update.mockRejectedValue(initError);

        // Act & Assert
        await expect(candidate.save()).rejects.toThrow(
            'No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución.'
        );
    });

    it('should throw not-found error when update fails with P2025 code', async () => {
        // Arrange
        const candidate = new Candidate({ id: 7, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        const notFoundError = Object.assign(new Error('Record not found'), { code: 'P2025' });
        prismaMock.candidate.update.mockRejectedValue(notFoundError);

        // Act & Assert
        await expect(candidate.save()).rejects.toThrow(
            'No se pudo encontrar el registro del candidato con el ID proporcionado.'
        );
    });

    it('should rethrow generic error as-is when update fails with other error', async () => {
        // Arrange
        const candidate = new Candidate({ id: 8, firstName: 'John', lastName: 'Doe', email: 'j@ex.com' });
        const genericError = new Error('Unexpected update error');
        prismaMock.candidate.update.mockRejectedValue(genericError);

        // Act & Assert
        await expect(candidate.save()).rejects.toThrow('Unexpected update error');
    });
});

// ---------------------------------------------------------------------------
// findOne()
// ---------------------------------------------------------------------------
describe('Candidate.findOne()', () => {
    it('should return a Candidate instance when a record is found', async () => {
        // Arrange
        const dbRecord = { id: 10, firstName: 'Alice', lastName: 'Wonder', email: 'alice@ex.com' };
        prismaMock.candidate.findUnique.mockResolvedValue(dbRecord);

        // Act
        const result = await Candidate.findOne(10);

        // Assert
        expect(prismaMock.candidate.findUnique).toHaveBeenCalledWith({ where: { id: 10 } });
        expect(result).toBeInstanceOf(Candidate);
        expect(result?.firstName).toBe('Alice');
    });

    it('should return null when no record is found', async () => {
        // Arrange
        prismaMock.candidate.findUnique.mockResolvedValue(null);

        // Act
        const result = await Candidate.findOne(999);

        // Assert
        expect(result).toBeNull();
    });
});
