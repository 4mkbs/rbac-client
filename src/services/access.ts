import api from './api';
import { AccessLevel, AccessMap, ImportResult, Person } from '../types';

export type PersonData = Omit<Person, 'id'>;

export const accessService = {
  getMap: async (): Promise<AccessMap> => (await api.get('/access')).data.data,

  savePerson: async (id: string | undefined, data: PersonData): Promise<void> => {
    await (id ? api.put(`/access/people/${id}`, data) : api.post('/access/people', data));
  },
  deletePerson: async (id: string): Promise<void> => {
    await api.delete(`/access/people/${id}`);
  },

  saveApp: async (id: string | undefined, name: string): Promise<void> => {
    await (id ? api.put(`/access/apps/${id}`, { name }) : api.post('/access/apps', { name }));
  },
  deleteApp: async (id: string): Promise<void> => {
    await api.delete(`/access/apps/${id}`);
  },

  setGrant: async (data: {
    personId: string;
    appId: string;
    level: AccessLevel;
    endsOn: string | null;
  }): Promise<void> => {
    await api.put('/access/grants', data);
  },
  removeGrant: async (id: string): Promise<void> => {
    await api.delete(`/access/grants/${id}`);
  },

  importCsv: async (csv: string, apply: boolean): Promise<ImportResult> =>
    (await api.post('/access/import', { csv, apply })).data.data,
};
