import { ZodError } from 'zod'
import { PatientModel } from '../models/Patient.js'
import { createPatientSchema } from '../validators/patientValidator.js'

export async function createPatient(req, res) {
  try {
    const parsed = createPatientSchema.parse(req.body)

    const patient = await PatientModel.create(parsed)

    return res.status(201).json({
      message: 'Patient saved successfully',
      data: {
        id: patient._id,
        fullName: patient.fullName,
        age: patient.age,
        riskLevel: patient.riskLevel,
        ward: patient.ward,
        createdAt: patient.createdAt,
      },
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    return res.status(500).json({ message: 'Unable to save patient' })
  }
}

export async function listPatients(_req, res) {
  const patients = await PatientModel.find().sort({ createdAt: -1 }).limit(50).lean()

  return res.status(200).json({ data: patients })
}
