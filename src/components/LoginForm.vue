<template>
  <div class="container">
    <h2>Валидация форм</h2>
    <form @submit.prevent="handleSubmit">
      <div class="field_container">
        <label>Логин:</label>
        <input v-model="form.values.email" type="email" name="email" />
        <span class="error">{{ form.errors.email }}</span>
      </div>
  
      <div class="field_container">
        <label>Пароль:</label>
        <input v-model="form.values.password" type="password" name="password" />
        <span class="error">{{ form.errors.password }}</span>
      </div>

      <div class="field_container">
        <label>Повторите пароль:</label>
        <input v-model="form.values.repeatPassword" type="password" name="repeatPassword" />
        <span class="error">{{ form.errors.repeatPassword }}</span>
      </div>
  
      <button type="submit" :disabled="!form.isValid.value">Отправить</button>
      <button type="button" @click="form.resetForm">Сбросить</button>
    </form>
  </div>
</template>

<script setup lang="ts">

import { useFormValidation, type ValidationRule } from '@/composables/useFormValidation';

const required: ValidationRule = (value) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return 'Заполните поле';
  }
  return true;
};

const emailFormat: ValidationRule = (value) => {
  if (!value) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value as string)) {
    return 'Неверный формат';
  }
  return true;
};

const minLength = (min: number): ValidationRule => (value) => {
  if (!value) return true;
  if ((value as string).length < min) {
    return `Минимальная длина строки ${min}`;
  }
  return true;
};

const repeatPassword: ValidationRule = (value, allValues) => {
  if (!value) return true;
  if (value !== allValues.password) {
    return 'Пароли не совпадают';
  }
  return true;
}

const form = useFormValidation(
  { email: '', password: '', repeatPassword: '' },
  {
    email: {
      rules: [required, emailFormat]
    },
    password: {
      rules: [required, minLength(6)]
    },
    repeatPassword: {
      rules: [required, repeatPassword]
    }
  },
  { validateOnInput: true }
);

const handleSubmit = () => {
  if (form.validateForm()) {
    console.log('Форма отправлена:', form.values);
    alert('Форма отправлена!');
  } else {
    form.focusFirstError();
    console.log('Форма не отправлена');
  }
};
</script>

<style scoped>
form {
    padding: 16px;
    background-color: #e0ffe1;
    border-radius: 16px;
    width: 480px;
}

.field_container {
    margin-bottom: 10px;
}

input {
    margin: 0 10px;
}

.error {
  color: red;
  font-size: 12px;
}
</style>