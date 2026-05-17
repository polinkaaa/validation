<template>
  <div class="container">
    <h2>Обращение к API по HTTP</h2>

    <div v-if="loading" style="color: blue;">Загрузка...</div>
    <div v-if="error" style="color: red;">Ошибка: {{ error }}</div>

    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
      <button @click="getUsers" :disabled="loading">GET всех пользователей</button>
      <button @click="getUser(1)" :disabled="loading">GET пользователя id=1</button>
      <button @click="createUser" :disabled="loading">POST нового пользователя</button>
      <button @click="updateUser(1)" :disabled="loading">PUT обновить id=1</button>
      <button @click="deleteUser(1)" :disabled="loading">DELETE id=1</button>
    </div>

    <hr v-if="data" />

    <div v-if="success && !loading" style="color: green;">Успешно!</div>

    <pre v-if="data">{{ JSON.stringify(data, null, 2) }}</pre>
  </div>
</template>

<script setup lang="ts">
import { useHttpRequest } from '@/composables/useHttpRequest';

const BASE_URL = 'http://localhost:3000/users';

const { data, loading, error, success, execute } = useHttpRequest(
  {
    url: BASE_URL,
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  },
  { immediate: false }
);

// GET всех пользователей
const getUsers = () => {
  execute({
    url: BASE_URL,
    method: 'GET',
    body: undefined,
  });
};

// GET одного пользователя по ID
const getUser = (id: number) => {
  execute({
    url: `${BASE_URL}/${id}`,
    method: 'GET',
  });
};

// POST нового пользователя
const createUser = () => {
  const newUser = {
    name: 'Борис',
  };
  execute({
    url: BASE_URL,
    method: 'POST',
    body: newUser,
  });
};

// PUT пользователя с id 1
const updateUser = (id: number) => {
  const updatedUser = {
      name: 'Николай',
      id: id,
  };
  execute({
    url: `${BASE_URL}/${id}`,
    method: 'PUT',
    body: updatedUser,
  });
};

// DELETE пользователя
const deleteUser = (id: number | string) => {
  execute({
    url: `${BASE_URL}/${id}`,
    method: 'DELETE',
  });
};
</script>