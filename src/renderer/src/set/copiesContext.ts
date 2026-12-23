import { createContext, useContext } from 'react'
import { AMOUNT } from '../../../shared/model/copies'

/** La colonna delle copie del set mostrato (di base `amount`), per tabella, modulo e menu */
export const CopiesColumnContext = createContext<string>(AMOUNT)

export const useCopiesColumn = (): string => useContext(CopiesColumnContext)
