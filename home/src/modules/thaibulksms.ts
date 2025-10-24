"use strict"

export class ThaibulkSMS {
  private api_url: string
  private api_key: string
  private api_secret: string
  private api_sender: string

  constructor(api_key: string, api_secret: string, api_sender: string) {
    this.api_url = "https://api-v2.thaibulksms.com"
    this.api_key = api_key
    this.api_secret = api_secret
    this.api_sender = api_sender
  }

  public sendSms(msisdn: string, content: string): Promise<boolean> {
    return new Promise(async (resolve) => {
      try {
        const resp = await fetch(`${this.api_url}/sms`, {
          method: "POST",
          body: new URLSearchParams({
            msisdn,
            message: content,
            sender: this.api_sender,
          }).toString(),
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${Buffer.from(
              `${this.api_key}:${this.api_secret}`
            ).toString("base64")}`,
          },
        })
        resolve(resp.status >= 200 && resp.status < 299)
      } catch (e) {
        resolve(false)
      }
    })
  }
}
