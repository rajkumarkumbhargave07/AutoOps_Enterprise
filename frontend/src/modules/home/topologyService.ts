import axios from 'axios'
import type { EntityDto, EntityRequest } from './topologyTypes'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token =
    localStorage.getItem('token') ??
    localStorage.getItem('authToken') ??
    localStorage.getItem('accessToken') ??
    sessionStorage.getItem('token') ??
    sessionStorage.getItem('authToken') ??
    sessionStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`
  }

  return config
})

const responseData = <T>(response: { data: T }) => response.data

const normalizeEntity = (entity: EntityDto): EntityDto => ({
  ...entity,
  caption: entity.caption ?? '',
  childrenIds: entity.childrenIds ?? [],
  attributes: entity.attributes ?? {},
})

export const getEntities = async (): Promise<EntityDto[]> => {
  const entities = responseData<EntityDto[]>(await api.get('/entities'))
  return entities.map(normalizeEntity)
}

export const getEntityById = async (id: number): Promise<EntityDto> => {
  return normalizeEntity(responseData(await api.get(`/entities/${id}`)))
}

export const createEntity = async (request: EntityRequest): Promise<EntityDto> => {
  return normalizeEntity(responseData(await api.post('/entities', request)))
}

export const updateEntity = async (id: number, request: EntityRequest): Promise<EntityDto> => {
  return normalizeEntity(responseData(await api.put(`/entities/${id}`, request)))
}

export const deleteEntity = async (id: number): Promise<void> => {
  await api.delete(`/entities/${id}`)
}

export const createChildEntity = async (
  parentId: number,
  request: EntityRequest
): Promise<{ child: EntityDto; parent: EntityDto }> => {
  const child = await createEntity({ ...request, childrenIds: [] })
  const parent = await getEntityById(parentId)
  const updatedParent = await updateEntity(parentId, {
    name: parent.name,
    caption: parent.caption,
    type: parent.type,
    childrenIds: [...(parent.childrenIds ?? []), child.id],
    attributes: parent.attributes ?? {},
  })
  return { child, parent: updatedParent }
}

export const deleteEntityAndCleanup = async (id: number): Promise<void> => {
  const allEntities = await getEntities()
  const parentUpdates = allEntities
    .filter(entity => entity.childrenIds?.includes(id))
    .map(parent =>
      updateEntity(parent.id, {
        name: parent.name,
        caption: parent.caption,
        type: parent.type,
        childrenIds: parent.childrenIds.filter(childId => childId !== id),
        attributes: parent.attributes ?? {},
      })
    )

  await Promise.all(parentUpdates)
  await deleteEntity(id)
}

export const getTopologyErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return 'Unable to load topology. Please try again.'
  }

  if (error.response?.status === 401 || error.response?.status === 403) {
    return 'Unable to load topology. Please sign in again before opening the topology graph.'
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Unable to load topology. Start the backend on http://localhost:8080 and check CORS.'
  }

  return error.response?.data?.message ?? 'Unable to load topology. Please check the backend connection.'
}
