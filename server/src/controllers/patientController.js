import { ZodError } from 'zod'
import { PatientModel } from '../models/Patient.js'
import { createPatientSchema } from '../validators/patientValidator.js'

export async function createPatient(req, res) {
  try {
    const parsed = createPatientSchema.parse(req.body)

    const patient = await PatientModel.create({
      name: parsed.fullName,
      age: parsed.age,
      ward: parsed.ward,
      bed: 'Unassigned',
      admissionDate: new Date(),
      primaryDiagnosis: parsed.diagnosis,
      diagnosis: parsed.diagnosis,
      symptoms: parsed.symptoms,
      gender: parsed.gender,
      riskLevel: parsed.riskLevel,
      currentStatus: parsed.riskLevel === 'high' ? 'Critical' : parsed.riskLevel === 'medium' ? 'Watcher' : 'Stable',
      criticalReason: parsed.riskLevel === 'high' ? parsed.symptoms : '',
    })

    return res.status(201).json({
      message: 'Patient saved successfully',
      data: {
        id: patient._id,
        fullName: patient.name,
        name: patient.name,
        age: patient.age,
        riskLevel: patient.riskLevel,
        ward: patient.ward,
        bed: patient.bed,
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

export async function getPatientById(req, res) {
  try {
    const patient = await PatientModel.findById(req.params.id).lean()

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    return res.status(200).json({ data: patient })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch patient' })
  }
}

export async function updatePatientClinical(req, res) {
  try {
    const { id } = req.params
    const { primaryDiagnosis, riskLevel, currentStatus, criticalReason } = req.body

    const patient = await PatientModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(typeof primaryDiagnosis === 'string' ? { primaryDiagnosis } : {}),
          ...(typeof riskLevel === 'string' ? { riskLevel } : {}),
          ...(typeof currentStatus === 'string' ? { currentStatus } : {}),
          ...(typeof criticalReason === 'string' ? { criticalReason } : {}),
        },
      },
      { new: true },
    ).lean()

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    return res.status(200).json({ message: 'Patient clinical details updated', data: patient })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update patient clinical details' })
  }
}

export async function addMedication(req, res) {
  try {
    const { id } = req.params
    const { name, dose, frequency, status = 'active', lastGiven = '', nextDue = '' } = req.body

    if (!name || !dose || !frequency) {
      return res.status(400).json({ message: 'name, dose and frequency are required' })
    }

    const patient = await PatientModel.findByIdAndUpdate(
      id,
      {
        $push: {
          medications: {
            name,
            dose,
            frequency,
            status,
            lastGiven,
            nextDue,
          },
        },
      },
      { new: true },
    ).lean()

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    return res.status(201).json({ message: 'Medication added', data: patient })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to add medication' })
  }
}

export async function addLab(req, res) {
  try {
    const { id } = req.params
    const {
      test,
      result = '',
      reference = '',
      status = 'pending',
      orderedAt = '',
      resultedAt = '',
    } = req.body

    if (!test) {
      return res.status(400).json({ message: 'test is required' })
    }

    const patient = await PatientModel.findByIdAndUpdate(
      id,
      {
        $push: {
          labs: {
            test,
            result,
            reference,
            status,
            orderedAt,
            resultedAt,
          },
        },
      },
      { new: true },
    ).lean()

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    return res.status(201).json({ message: 'Lab added', data: patient })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to add lab' })
  }
}
