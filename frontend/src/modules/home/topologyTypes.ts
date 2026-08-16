export type EntityType =
  | 'GROUP'
  | 'APPLICATION'
  | 'WINDOWS'
  | 'LINUX'
  | 'ORACLE'
  | 'MSSQL'
  | 'MYSQL'
  | 'POSTGRES'
  | 'OSCPU'
  | 'OSMEMORY'
  | 'SERVICE'
  | 'DISK'
  | 'MOUNTPOINT'

export type EntityDto = {
  id: number
  name: string
  caption: string
  type: EntityType
  childrenIds: number[]
  attributes: Record<string, string>
}

export type EntityRequest = {
  name: string
  caption: string
  type: EntityType
  childrenIds: number[]
  attributes: Record<string, string>
}

export type EntityNode = EntityDto & {
  children: EntityNode[]
}

export const entityTypeLabels: Record<EntityType, string> = {
  GROUP: 'Group',
  APPLICATION: 'Application',
  WINDOWS: 'Windows',
  LINUX: 'Linux',
  ORACLE: 'Oracle',
  MSSQL: 'MSSQL',
  MYSQL: 'MySQL',
  POSTGRES: 'Postgres',
  OSCPU: 'OS CPU',
  OSMEMORY: 'OS Memory',
  SERVICE: 'Service',
  DISK: 'Disk',
  MOUNTPOINT: 'Mount Point',
}

export const childEntityOptions: Record<EntityType, EntityType[]> = {
  GROUP: ['APPLICATION'],
  APPLICATION: ['WINDOWS', 'LINUX', 'ORACLE', 'MSSQL', 'MYSQL', 'POSTGRES'],
  WINDOWS: ['OSCPU', 'OSMEMORY', 'SERVICE', 'DISK'],
  LINUX: ['OSCPU', 'OSMEMORY', 'SERVICE', 'MOUNTPOINT'],
  ORACLE: [],
  MSSQL: [],
  MYSQL: [],
  POSTGRES: [],
  OSCPU: [],
  OSMEMORY: [],
  SERVICE: [],
  DISK: [],
  MOUNTPOINT: [],
}

export function buildEntityTree(entities: EntityDto[]): EntityNode[] {
  const nodeMap = new Map<number, EntityNode>()
  const childIds = new Set<number>()

  // Create node entries without linking children yet
  entities.forEach(entity => {
    nodeMap.set(entity.id, { ...entity, children: [] })
  })

  // Link children while guarding against self-references and duplicates
  entities.forEach(entity => {
    const parent = nodeMap.get(entity.id)
    entity.childrenIds?.forEach(childId => {
      if (childId === entity.id) {
        // skip self reference
        return
      }
      const child = nodeMap.get(childId)
      if (parent && child) {
        // avoid duplicate child entries
        if (!parent.children.find(c => c.id === child.id)) {
          parent.children.push(child)
        }
        childIds.add(childId)
      }
    })
  })

  // Roots are nodes that are not referenced as any node's child
  return Array.from(nodeMap.values()).filter(node => !childIds.has(node.id))
}

export const allEntityTypes = Object.keys(entityTypeLabels) as EntityType[]

export type EntityAttributeDefinition = {
  key: string
  label: string
  placeholder?: string
}

export const entityAttributeDefinitions: Partial<Record<EntityType, EntityAttributeDefinition[]>> = {
  WINDOWS: [
    { key: 'fqdn', label: 'FQDN', placeholder: 'server01.company.com' },
    { key: 'ipAddress', label: 'IP Address', placeholder: '10.10.1.25' },
  ],
  LINUX: [
    { key: 'fqdn', label: 'FQDN', placeholder: 'server01.company.com' },
    { key: 'ipAddress', label: 'IP Address', placeholder: '10.10.1.25' },
  ],
}

export function getAvailableChildTypes(parentType: EntityType): EntityType[] {
  return childEntityOptions[parentType] ?? []
}
