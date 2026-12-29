import { BaseModel, beforeCreate, beforeFetch, beforeFind, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import { randomUUID } from 'node:crypto'

export default class AbstractModel extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare identifier: string

  @column.dateTime({
    autoCreate: true,
    serialize: (dateValue: DateTime | null) => {
      return dateValue
        ? dateValue.setZone('Africa/Lagos').toLocaleString(DateTime.DATETIME_FULL)
        : dateValue
    },
  })
  declare createdAt: DateTime

  @column.dateTime({
    autoCreate: true,
    autoUpdate: true,
    serialize: (dateValue: DateTime | null) => {
      return dateValue
        ? dateValue.setZone('Africa/Lagos').toLocaleString(DateTime.DATETIME_FULL)
        : dateValue
    },
  })
  declare updatedAt: DateTime

  @column.dateTime({
    serialize: (dateValue: DateTime | null) => {
      return dateValue
        ? dateValue.setZone('Africa/Lagos').toLocaleString(DateTime.DATETIME_FULL)
        : dateValue
    },
  })
  declare deletedAt: DateTime | null

  public async softDelete() {
    this.deletedAt = DateTime.now()
    await this.save()
  }

  /**
   * True for people: a past ride still needs a customer to show, even a deleted one, whose
   * name has been replaced by then. Lists and searches never include deleted records.
   */
  static keepsDeletedInRelations = false

  @beforeFind()
  public static softDeletesFind = (query: ModelQueryBuilderContract<typeof BaseModel>) => {
    query.whereNull('deleted_at')
  }

  @beforeFetch()
  public static softDeletesFetch = (query: ModelQueryBuilderContract<typeof BaseModel>) => {
    const { isRelatedPreloadQuery } = query as { isRelatedPreloadQuery?: boolean }
    if (isRelatedPreloadQuery && (query.model as typeof AbstractModel).keepsDeletedInRelations) {
      return
    }
    query.whereNull('deleted_at')
  }

  @beforeCreate()
  public static async generateIdentifier(model: AbstractModel) {
    model.identifier = randomUUID()
  }
}
