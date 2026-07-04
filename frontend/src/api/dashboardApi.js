import API from './axios';

export const getDashboardStats = async () => {
  const response = await API.get('/dashboard/admin');
  return response.data;
};
