// Cobertura estimada: ~85%

import { addCandidate } from '../application/services/candidateService';
import { Candidate } from '../domain/models/Candidate';
import { Education } from '../domain/models/Education';
import { WorkExperience } from '../domain/models/WorkExperience';
import { Resume } from '../domain/models/Resume';

jest.mock('../domain/models/Candidate');
jest.mock('../domain/models/Education');
jest.mock('../domain/models/WorkExperience');
jest.mock('../domain/models/Resume');

const MockedCandidate = Candidate as jest.MockedClass<typeof Candidate>;
const MockedEducation = Education as jest.MockedClass<typeof Education>;
const MockedWorkExperience = WorkExperience as jest.MockedClass<typeof WorkExperience>;
const MockedResume = Resume as jest.MockedClass<typeof Resume>;

describe('addCandidate', () => {
    let mockCandidateSave: jest.Mock;
    let mockCandidateInstance: Partial<Candidate> & { save: jest.Mock };

    let lastEducationInstance: Partial<Education> & { save: jest.Mock };
    let lastWorkExperienceInstance: Partial<WorkExperience> & { save: jest.Mock };
    let lastResumeInstance: Partial<Resume> & { save: jest.Mock };

    beforeEach(() => {
        jest.clearAllMocks();

        mockCandidateSave = jest.fn();
        mockCandidateInstance = {
            save: mockCandidateSave,
            education: [],
            workExperience: [],
            resumes: [],
        };

        MockedCandidate.mockImplementation((data: any) => {
            mockCandidateInstance.id = data.id;
            mockCandidateInstance.firstName = data.firstName;
            mockCandidateInstance.lastName = data.lastName;
            mockCandidateInstance.email = data.email;
            mockCandidateInstance.phone = data.phone;
            mockCandidateInstance.address = data.address;
            mockCandidateInstance.education = [];
            mockCandidateInstance.workExperience = [];
            mockCandidateInstance.resumes = [];
            return mockCandidateInstance as unknown as Candidate;
        });

        MockedEducation.mockImplementation((data: any) => {
            const educationSave = jest.fn();
            lastEducationInstance = {
                save: educationSave,
                institution: data.institution,
                title: data.title,
                startDate: data.startDate,
                endDate: data.endDate,
                candidateId: data.candidateId,
            };
            return lastEducationInstance as unknown as Education;
        });

        MockedWorkExperience.mockImplementation((data: any) => {
            const workExperienceSave = jest.fn();
            lastWorkExperienceInstance = {
                save: workExperienceSave,
                company: data.company,
                position: data.position,
                description: data.description,
                startDate: data.startDate,
                endDate: data.endDate,
                candidateId: data.candidateId,
            };
            return lastWorkExperienceInstance as unknown as WorkExperience;
        });

        MockedResume.mockImplementation((data: any) => {
            const resumeSave = jest.fn();
            lastResumeInstance = {
                save: resumeSave,
                filePath: data.filePath,
                fileType: data.fileType,
                candidateId: data.candidateId,
            };
            return lastResumeInstance as unknown as Resume;
        });
    });

    // -------------------------------------------------------------------------
    // Escenario 1 — solo campos mínimos requeridos
    // -------------------------------------------------------------------------
    describe('with minimum required fields only', () => {
        it('should save the candidate and return the saved entity when only required fields are provided', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
            };
            const savedCandidate = { id: 1, ...candidateData };
            mockCandidateSave.mockResolvedValue(savedCandidate);

            // Act
            const result = await addCandidate(candidateData);

            // Assert
            expect(MockedCandidate).toHaveBeenCalledTimes(1);
            expect(MockedCandidate).toHaveBeenCalledWith(candidateData);
            expect(mockCandidateSave).toHaveBeenCalledTimes(1);
            expect(result).toEqual(savedCandidate);
        });

        it('should not create Education instances when educations is absent', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
            };
            mockCandidateSave.mockResolvedValue({ id: 1, ...candidateData });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedEducation).not.toHaveBeenCalled();
        });

        it('should not create WorkExperience instances when workExperiences is absent', async () => {
            // Arrange
            const candidateData = {
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@example.com',
            };
            mockCandidateSave.mockResolvedValue({ id: 2, ...candidateData });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedWorkExperience).not.toHaveBeenCalled();
        });

        it('should not create Resume instances when cv is absent', async () => {
            // Arrange
            const candidateData = {
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@example.com',
            };
            mockCandidateSave.mockResolvedValue({ id: 2, ...candidateData });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedResume).not.toHaveBeenCalled();
        });
    });

    // -------------------------------------------------------------------------
    // Escenario 2 — todos los campos incluidos documentos
    // -------------------------------------------------------------------------
    describe('with all fields including education, work experience and CV', () => {
        it('should save candidate and all related entities when full payload is provided', async () => {
            // Arrange
            const educationData = {
                institution: 'MIT',
                title: 'BSc Computer Science',
                startDate: '2015-09-01',
                endDate: '2019-06-30',
            };
            const workExperienceData = {
                company: 'Acme Corp',
                position: 'Software Engineer',
                description: 'Developed backend services',
                startDate: '2019-07-01',
                endDate: '2022-12-31',
            };
            const cvData = {
                filePath: '/uploads/cv-john.pdf',
                fileType: 'application/pdf',
            };
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                phone: '+1 555-1234',
                address: '123 Main St',
                educations: [educationData],
                workExperiences: [workExperienceData],
                cv: cvData,
            };
            const savedCandidate = { id: 42, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' };
            mockCandidateSave.mockResolvedValue(savedCandidate);
            // Save mocks for sub-entities are set in beforeEach via mockImplementation

            // Act
            const result = await addCandidate(candidateData);

            // Assert — candidate
            expect(MockedCandidate).toHaveBeenCalledTimes(1);
            expect(mockCandidateSave).toHaveBeenCalledTimes(1);
            expect(result).toEqual(savedCandidate);

            // Assert — education
            expect(MockedEducation).toHaveBeenCalledTimes(1);
            expect(MockedEducation).toHaveBeenCalledWith(educationData);
            expect(lastEducationInstance.candidateId).toBe(42);
            expect(lastEducationInstance.save).toHaveBeenCalledTimes(1);

            // Assert — work experience
            expect(MockedWorkExperience).toHaveBeenCalledTimes(1);
            expect(MockedWorkExperience).toHaveBeenCalledWith(workExperienceData);
            expect(lastWorkExperienceInstance.candidateId).toBe(42);
            expect(lastWorkExperienceInstance.save).toHaveBeenCalledTimes(1);

            // Assert — resume
            expect(MockedResume).toHaveBeenCalledTimes(1);
            expect(MockedResume).toHaveBeenCalledWith(cvData);
            expect(lastResumeInstance.candidateId).toBe(42);
            expect(lastResumeInstance.save).toHaveBeenCalledTimes(1);
        });

        it('should save multiple educations when educations array has more than one entry', async () => {
            // Arrange
            const candidateData = {
                firstName: 'Maria',
                lastName: 'Garcia',
                email: 'maria.garcia@example.com',
                educations: [
                    { institution: 'Harvard', title: 'BA Economics', startDate: '2010-09-01', endDate: '2014-06-30' },
                    { institution: 'Stanford', title: 'MBA', startDate: '2015-09-01', endDate: '2017-06-30' },
                ],
            };
            const savedCandidate = { id: 10, ...candidateData };
            mockCandidateSave.mockResolvedValue(savedCandidate);

            // Track education save calls across instances
            const educationSaveMocks: jest.Mock[] = [];
            MockedEducation.mockImplementation((data: any) => {
                const educationSave = jest.fn().mockResolvedValue({});
                educationSaveMocks.push(educationSave);
                lastEducationInstance = { save: educationSave, institution: data.institution, candidateId: undefined };
                return lastEducationInstance as unknown as Education;
            });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedEducation).toHaveBeenCalledTimes(2);
            expect(educationSaveMocks).toHaveLength(2);
            educationSaveMocks.forEach(saveMock => {
                expect(saveMock).toHaveBeenCalledTimes(1);
            });
        });

        it('should save multiple workExperiences when workExperiences array has more than one entry', async () => {
            // Arrange
            const candidateData = {
                firstName: 'Carlos',
                lastName: 'Lopez',
                email: 'carlos.lopez@example.com',
                workExperiences: [
                    { company: 'Corp A', position: 'Junior Dev', startDate: '2018-01-01', endDate: '2020-12-31' },
                    { company: 'Corp B', position: 'Senior Dev', startDate: '2021-01-01' },
                ],
            };
            const savedCandidate = { id: 11, ...candidateData };
            mockCandidateSave.mockResolvedValue(savedCandidate);

            const weSaveMocks: jest.Mock[] = [];
            MockedWorkExperience.mockImplementation((data: any) => {
                const weSave = jest.fn().mockResolvedValue({});
                weSaveMocks.push(weSave);
                lastWorkExperienceInstance = { save: weSave, company: data.company, candidateId: undefined };
                return lastWorkExperienceInstance as unknown as WorkExperience;
            });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedWorkExperience).toHaveBeenCalledTimes(2);
            expect(weSaveMocks).toHaveLength(2);
            weSaveMocks.forEach(saveMock => {
                expect(saveMock).toHaveBeenCalledTimes(1);
            });
        });

        it('should not create Resume instance when cv is an empty object', async () => {
            // Arrange
            const candidateData = {
                firstName: 'Ana',
                lastName: 'Torres',
                email: 'ana.torres@example.com',
                cv: {},
            };
            mockCandidateSave.mockResolvedValue({ id: 5, ...candidateData });

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(MockedResume).not.toHaveBeenCalled();
        });

        it('should assign the correct candidateId to education and push it onto candidate.education', async () => {
            // Arrange
            const educationData = { institution: 'Oxford', title: 'PhD Physics', startDate: '2020-09-01' };
            const candidateData = {
                firstName: 'Isaac',
                lastName: 'Newton',
                email: 'isaac.newton@example.com',
                educations: [educationData],
            };
            const savedCandidate = { id: 99 };
            mockCandidateSave.mockResolvedValue(savedCandidate);
            lastEducationInstance = { save: jest.fn().mockResolvedValue({}), candidateId: undefined } as unknown as Partial<Education> & { save: jest.Mock };
            MockedEducation.mockImplementation(() => lastEducationInstance as unknown as Education);

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(lastEducationInstance.candidateId).toBe(99);
            expect(mockCandidateInstance.education).toHaveLength(1);
        });

        it('should assign the correct candidateId to workExperience and push it onto candidate.workExperience', async () => {
            // Arrange
            const weData = { company: 'Newton Labs', position: 'Physicist', startDate: '2020-09-01' };
            const candidateData = {
                firstName: 'Isaac',
                lastName: 'Newton',
                email: 'isaac.newton2@example.com',
                workExperiences: [weData],
            };
            const savedCandidate = { id: 100 };
            mockCandidateSave.mockResolvedValue(savedCandidate);
            lastWorkExperienceInstance = { save: jest.fn().mockResolvedValue({}), candidateId: undefined } as unknown as Partial<WorkExperience> & { save: jest.Mock };
            MockedWorkExperience.mockImplementation(() => lastWorkExperienceInstance as unknown as WorkExperience);

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(lastWorkExperienceInstance.candidateId).toBe(100);
            expect(mockCandidateInstance.workExperience).toHaveLength(1);
        });

        it('should assign the correct candidateId to resume and push it onto candidate.resumes', async () => {
            // Arrange
            const cvData = { filePath: '/uploads/cv.pdf', fileType: 'application/pdf' };
            const candidateData = {
                firstName: 'Albert',
                lastName: 'Einstein',
                email: 'albert.einstein@example.com',
                cv: cvData,
            };
            const savedCandidate = { id: 77 };
            mockCandidateSave.mockResolvedValue(savedCandidate);
            lastResumeInstance = { save: jest.fn().mockResolvedValue({}), candidateId: undefined } as unknown as Partial<Resume> & { save: jest.Mock };
            MockedResume.mockImplementation(() => lastResumeInstance as unknown as Resume);

            // Act
            await addCandidate(candidateData);

            // Assert
            expect(lastResumeInstance.candidateId).toBe(77);
            expect(mockCandidateInstance.resumes).toHaveLength(1);
        });
    });

    // -------------------------------------------------------------------------
    // Escenario 3 — campos obligatorios faltantes y errores
    // -------------------------------------------------------------------------
    describe('with missing or invalid fields', () => {
        it('should throw an error when firstName is absent', async () => {
            // Arrange
            const candidateData = {
                lastName: 'Doe',
                email: 'john.doe@example.com',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid name');
        });

        it('should throw an error when lastName is absent', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                email: 'john.doe@example.com',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid name');
        });

        it('should throw an error when email is absent', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid email');
        });

        it('should throw an error when email has an invalid format', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'not-a-valid-email',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid email');
        });

        it('should throw an error when firstName is only one character long', async () => {
            // Arrange
            const candidateData = {
                firstName: 'J',
                lastName: 'Doe',
                email: 'john.doe@example.com',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid name');
        });

        it('should throw an error when phone has an invalid format', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                phone: 'not-a-phone',
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid phone');
        });

        it('should throw an error when an education entry has an empty institution', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                educations: [
                    { institution: '', title: 'BSc', startDate: '2015-09-01' },
                ],
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid institution');
        });

        it('should throw an error when a workExperience entry has an empty company', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                workExperiences: [
                    { company: '', position: 'Dev', startDate: '2019-01-01' },
                ],
            };

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Invalid company');
        });

        it('should throw "The email already exists in the database" when Prisma returns a P2002 error', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'duplicate@example.com',
            };
            const prismaError = Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
            mockCandidateSave.mockRejectedValue(prismaError);

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow(
                'The email already exists in the database'
            );
        });

        it('should rethrow generic database errors as-is when error code is not P2002', async () => {
            // Arrange
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.generic@example.com',
            };
            const genericError = new Error('Some generic DB error');
            mockCandidateSave.mockRejectedValue(genericError);

            // Act & Assert
            await expect(addCandidate(candidateData)).rejects.toThrow('Some generic DB error');
        });
    });
});
