<template>
  <dialog
    ref="dialog"
    class="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-lg bg-white p-6 text-ink backdrop:bg-ink/50 sm:p-8"
    aria-labelledby="transaction-form-title"
    @close="emit('close')"
  >
    <form class="space-y-5" @submit.prevent="emit('save', { ...form })">
      <h2 id="transaction-form-title" class="text-2xl font-semibold">
        {{ transaction ? `Edit ${transaction.label}` : 'Add transaction' }}
      </h2>

      <div class="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <div>
          <label class="label" for="name">Transaction name</label>
          <input id="name" v-model.trim="form.label" class="field" maxlength="40" autocomplete="off" required />
        </div>
        <div>
          <label class="label" for="prefix">Prefix</label>
          <input
            id="prefix"
            :value="form.prefix"
            class="field text-center font-semibold uppercase"
            maxlength="1"
            pattern="[A-Za-z]"
            title="One letter, A to Z"
            autocomplete="off"
            required
            @input="form.prefix = ($event.target as HTMLInputElement).value.toUpperCase()"
          />
        </div>
      </div>
      <p class="text-muted">
        Numbers will look like {{ form.prefix || 'L' }}1, {{ form.prefix || 'L' }}2, and
        P-{{ form.prefix || 'L' }}1 in the priority lane.
      </p>

      <fieldset v-for="question in questions" :key="question.key">
        <legend class="label">{{ question.title }}</legend>
        <div class="grid grid-cols-2 gap-3">
          <label v-for="option in question.options" :key="option.label" class="choice min-h-12 text-base">
            <input
              type="radio"
              class="sr-only"
              :name="question.key"
              :checked="form[question.key] === option.value"
              @change="choose(question.key, option.value)"
            />
            {{ option.label }}
          </label>
        </div>
      </fieldset>

      <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>

      <div class="flex justify-end gap-3">
        <button type="button" class="btn" @click="dialog?.close()">Cancel</button>
        <button class="btn btn-primary" :disabled="busy">Save transaction</button>
      </div>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import type { TransactionInput, TransactionType } from '../transactions.api';

const props = defineProps<{ transaction?: TransactionType; error: string; busy: boolean }>();
const emit = defineEmits<{ save: [input: TransactionInput]; close: [] }>();

type Choice = 'needsMember' | 'needsAmount';

const dialog = ref<HTMLDialogElement>();
const form = reactive<TransactionInput>({
  label: props.transaction?.label ?? '',
  prefix: props.transaction?.prefix ?? '',
  needsMember: props.transaction?.needsMember ?? true,
  needsAmount: props.transaction?.needsAmount ?? false,
  active: props.transaction?.active ?? true,
});

const questions: {
  key: Choice;
  title: string;
  options: { label: string; value: boolean }[];
}[] = [
  {
    key: 'needsMember',
    title: 'Member number',
    options: [
      { label: 'Required, must exist', value: true },
      { label: 'Optional', value: false },
    ],
  },
  {
    key: 'needsAmount',
    title: 'Amount',
    options: [
      { label: 'With amount', value: true },
      { label: 'No amount', value: false },
    ],
  },
];

const choose = (key: Choice, value: boolean) => Object.assign(form, { [key]: value });

onMounted(() => dialog.value?.showModal());
</script>
