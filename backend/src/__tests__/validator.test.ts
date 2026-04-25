// Cobertura estimada: ~95%

import { validateCandidateData } from '../application/validator';

beforeEach(() => jest.clearAllMocks());

// ---------------------------------------------------------------------------
// Helpers — build minimal valid base objects
// ---------------------------------------------------------------------------
const validBase = () => ({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
});

const validEducation = () => ({
    institution: 'MIT',
    title: 'BSc Computer Science',
    startDate: '2015-09-01',
});

const validExperience = () => ({
    company: 'Acme Corp',
    position: 'Software Engineer',
    startDate: '2019-07-01',
});

const validCv = () => ({
    filePath: '/uploads/cv.pdf',
    fileType: 'application/pdf',
});

// ---------------------------------------------------------------------------
// data.id present — early return (line 87-89)
// ---------------------------------------------------------------------------
describe('validateCandidateData — with id present', () => {
    it('should return without validating any field when data.id is provided', () => {
        // Arrange
        const data = { id: 1 }; // no firstName, email, etc.

        // Act & Assert — must NOT throw
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});

// ---------------------------------------------------------------------------
// Happy-path — full valid payload
// ---------------------------------------------------------------------------
describe('validateCandidateData — happy path', () => {
    it('should not throw when all fields are valid', () => {
        // Arrange
        const data = {
            ...validBase(),
            phone: '+1 555-1234',
            address: '123 Main St',
            educations: [{ ...validEducation(), endDate: '2019-06-30' }],
            workExperiences: [{ ...validExperience(), endDate: '2022-12-31', description: 'Built things' }],
            cv: validCv(),
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('should not throw when optional fields are absent', () => {
        // Arrange
        const data = { ...validBase() };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});

// ---------------------------------------------------------------------------
// validateAddress (line 34)
// ---------------------------------------------------------------------------
describe('validateCandidateData — validateAddress', () => {
    it('should throw "Invalid address" when address exceeds 100 characters', () => {
        // Arrange
        const data = {
            ...validBase(),
            address: 'A'.repeat(101),
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid address');
    });

    it('should not throw when address is exactly 100 characters', () => {
        // Arrange
        const data = {
            ...validBase(),
            address: 'A'.repeat(100),
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});

// ---------------------------------------------------------------------------
// validateDate (line 28) — triggered via education.startDate
// ---------------------------------------------------------------------------
describe('validateCandidateData — validateDate', () => {
    it('should throw "Invalid date" when education startDate has an invalid format', () => {
        // Arrange
        const data = {
            ...validBase(),
            educations: [{ ...validEducation(), startDate: '15-09-2015' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid date');
    });
});

// ---------------------------------------------------------------------------
// validateEducation (lines 44, 48, 53)
// ---------------------------------------------------------------------------
describe('validateCandidateData — validateEducation', () => {
    it('should throw "Invalid title" when education title is empty', () => {
        // Arrange
        const data = {
            ...validBase(),
            educations: [{ ...validEducation(), title: '' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid title');
    });

    it('should throw "Start date is required for education" when education startDate is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            educations: [{ institution: 'MIT', title: 'BSc', startDate: '' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Start date is required for education');
    });

    it('should throw "Invalid end date" when education endDate has an invalid format', () => {
        // Arrange
        const data = {
            ...validBase(),
            educations: [{ ...validEducation(), endDate: '30-06-2019' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid end date');
    });

    it('should not throw when education endDate is absent', () => {
        // Arrange — endDate omitted
        const data = {
            ...validBase(),
            educations: [validEducation()],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('should not throw when education endDate is a valid date', () => {
        // Arrange
        const data = {
            ...validBase(),
            educations: [{ ...validEducation(), endDate: '2019-06-30' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});

// ---------------------------------------------------------------------------
// validateExperience (lines 63, 67, 71, 76)
// ---------------------------------------------------------------------------
describe('validateCandidateData — validateExperience', () => {
    it('should throw "Invalid position" when experience position is empty', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [{ ...validExperience(), position: '' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid position');
    });

    it('should throw "Invalid description" when experience description exceeds 200 characters', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [{ ...validExperience(), description: 'D'.repeat(201) }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid description');
    });

    it('should throw "Start date is required for work experience" when experience startDate is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [{ company: 'Acme', position: 'Dev', startDate: '' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Start date is required for work experience');
    });

    it('should throw "Invalid end date" when experience endDate has an invalid format', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [{ ...validExperience(), endDate: '31-12-2022' }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid end date');
    });

    it('should not throw when experience description is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [validExperience()],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('should not throw when experience description is exactly 200 characters', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [{ ...validExperience(), description: 'D'.repeat(200) }],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('should not throw when experience endDate is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            workExperiences: [validExperience()],
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});

// ---------------------------------------------------------------------------
// validateCV (line 82)
// ---------------------------------------------------------------------------
describe('validateCandidateData — validateCV', () => {
    it('should throw "Invalid CV data" when cv.filePath is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            cv: { fileType: 'application/pdf' },
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
    });

    it('should throw "Invalid CV data" when cv.fileType is absent', () => {
        // Arrange
        const data = {
            ...validBase(),
            cv: { filePath: '/uploads/cv.pdf' },
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
    });

    it('should throw "Invalid CV data" when cv is not an object', () => {
        // Arrange — cv with both keys populated but one is not a string type
        const data = {
            ...validBase(),
            cv: { filePath: 123 as unknown as string, fileType: 'application/pdf' },
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
    });

    it('should not throw when cv has both filePath and fileType as strings', () => {
        // Arrange
        const data = {
            ...validBase(),
            cv: validCv(),
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('should not throw when cv is an empty object', () => {
        // Arrange — empty cv object: validateCV is guarded by Object.keys check in validateCandidateData
        const data = {
            ...validBase(),
            cv: {},
        };

        // Act & Assert
        expect(() => validateCandidateData(data)).not.toThrow();
    });
});
