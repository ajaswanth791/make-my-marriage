import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common'
import { createConnection } from 'mongoose'
import { API_CONFIG, type ApiConfig } from '../config/environment'

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly connection = createConnection()
  private opening?: Promise<unknown>

  constructor(@Inject(API_CONFIG) private readonly config: ApiConfig) {}

  async ping(): Promise<void> {
    if (this.opening) {
      await this.opening
    } else if (this.connection.readyState !== 1) {
      this.opening = this.connection.openUri(this.config.mongoUri, {
        autoCreate: false,
        autoIndex: false,
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 1500,
      })
      try {
        await this.opening
      } finally {
        this.opening = undefined
      }
    }
    const db = this.connection.db
    if (!db || this.connection.readyState !== 1) {
      throw new Error('Database not connected')
    }
    await db.command({ ping: 1 }, { timeoutMS: 1500 })
  }

  async onApplicationShutdown(): Promise<void> {
    await this.opening?.catch(() => undefined)
    await this.connection.destroy()
  }
}
