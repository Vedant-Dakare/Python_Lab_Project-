import { Router } from 'express'
import { createPatient, listPatients } from '../controllers/patientController.js'

export const patientRouter = Router()

patientRouter.post('/', createPatient)
patientRouter.get('/', listPatients)
