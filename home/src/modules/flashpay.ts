import axios from 'axios'
import { sign } from '../utils/jwt'

const API_ENDPOINT = "https://api.dev.flash-pay.io:1337"
const API_KEY = "aee7a6be-ba2e-41f5-ae19-11f7d2eebfd5"
const SECRET_KEY = "8e09c2e0-14cd-40d5-b917-06d3ffc637d6"
const MERCHANT_ID = "DuQcHNnN7C"
const CLIENT_ID = "T95kncVMYQ"

function endpoint(...path: string[]) {
  const url = new URL(path.join('/'), API_ENDPOINT)
  return url.toString()
}

export function verifyClientId(clientId: string) {
  return clientId === CLIENT_ID
}

export function verifyMerchantId(merchantId: string) {
  return merchantId === MERCHANT_ID
}

export function convertBankName(bankName: string) {
  switch (bankName) {
    case 'bank-scb': return 'SCB'
    case 'bank-kbank': return 'KBANK'
    case 'bank-bbl': return 'BBL'
    case 'bank-tmb': return 'TMB'
    case 'bank-tbank': return 'TBANK'
    case 'bank-kkp': return 'KKP'
    case 'bank-ktb': return 'KTB'
    case 'bank-bay': return 'BAY'
    case 'bank-cimb': return 'CIMB'
    case 'bank-uob': return 'UOB'
    case 'bank-ibank': return 'IBANK'
    case 'bank-tbank': return 'TBANK'
    default: return bankName
  }
}

export function getSignature(timestamp = Date.now()) {
  const PAYLOAD = {
    "merchantId": MERCHANT_ID, 
    "clientId": CLIENT_ID, 
    "iat": timestamp
  }

  return sign(PAYLOAD, SECRET_KEY)
}

export async function getListBank() {
  const { data } = await axios.get(endpoint('/api/v1/client/bank/list/code'), {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

export async function getAccountName(bankAccountNumber: string, bankName: string) {
  const { data } = await axios.post(endpoint('/api/v1/client/bank/verify/bankAccountName'), {
    bankAccountNumber,
    bankName
  }, {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

type CreateDepositParams = {
  transactionId: string
  bankAccountNumber: string
  bankName: string
  name: string
  amount: number
  callbackUrl: string
  type: string
}

export async function createDeposit({
  transactionId,
  bankAccountNumber,
  bankName,
  name,
  amount,
  callbackUrl,
  type,
}: CreateDepositParams) {
  const timestamp = Date.now()

  const { data } = await axios.post(endpoint('/api/v1/deposit/create'), {
    clientId: CLIENT_ID,
    merchantId: MERCHANT_ID,
    transactionId,
    bankAccountNumber,
    bankName,
    name,
    amount,
    callbackUrl,
    type,
    timeout: 5, 
    signature: getSignature(timestamp),
    timestamp: timestamp,
  }, {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

export async function getDepositTransaction(referenceId: string) {
  const { data } = await axios.get(endpoint('/api/v1/deposit/' + referenceId), {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

export async function createPayout() {
  const timestamp = Date.now()

  const { data } = await axios.post(endpoint('/api/v1/payout/create'), {
    clientId: CLIENT_ID,
    merchantId: MERCHANT_ID,
    transactionId: "POP0PTB01776723e7X1",
    bankAccountNumber: "6xxxxxxx04",
    amount: 10,
    bankName: "KTB",
    name: "เฮง ร่ำรวย",
    phone: "",
    callbackUrl: "https://xxxx.com/callback",
    signature: getSignature(timestamp),
    timestamp: timestamp,
  }, {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

export async function getPayoutTransaction(referenceId: string) {
  const { data } = await axios.get(endpoint('/api/v1/payout/' + referenceId), {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}

export async function getMerchantBalance() {
  const { data } = await axios.get(endpoint('/api/v1/merchant/balance?merchantId=' + MERCHANT_ID), {
    headers: {
      'x-api-key': API_KEY,
    }
  })

  return data
}
