export interface PresignedTransfer {
  url: string
  expiresAt: Date
  headers?: Readonly<Record<string, string>>
}

// Provider implementations are introduced with the authorized media upload workflow.
export interface ObjectStorage {
  signUpload(
    key: string,
    contentType: string,
    expiresInSeconds: number,
  ): Promise<PresignedTransfer>
  signDownload(
    key: string,
    expiresInSeconds: number,
  ): Promise<PresignedTransfer>
  delete(key: string): Promise<void>
}
