<template>
  <form class="space-y-5" @submit.prevent="submit">
    <div class="grid gap-5" :class="{ 'sm:grid-cols-2': type.needsAmount }">
      <div>
        <label class="label text-lg" for="member">
          Member number
          <span v-if="!type.needsMember" class="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="member"
          ref="memberInput"
          v-model.trim="memberNo"
          class="field min-h-16 text-2xl"
          maxlength="10"
          autocomplete="off"
          :required="type.needsMember"
          :aria-invalid="!!error"
          @focus="activeField = 'member'"
        />
      </div>
      <div v-if="type.needsAmount">
        <label class="label text-lg" for="amount">Amount</label>
        <input
          id="amount"
          ref="amountInput"
          v-model.trim="amount"
          class="field min-h-16 text-2xl"
          inputmode="decimal"
          maxlength="13"
          pattern="\d{1,10}(\.\d{1,2})?"
          title="Numbers only, for example 1500.50"
          autocomplete="off"
          required
          @focus="activeField = 'amount'"
        />
      </div>
    </div>

    <!-- Fixed height, so the keyboard stays in place when an error appears. -->
    <p role="alert" class="min-h-7 text-lg font-semibold text-ribbon">{{ error }}</p>

    <!-- Phones already show their own keyboard. -->
    <ScreenKeyboard
      class="hidden sm:grid"
      :numbers-only="activeField === 'amount'"
      @type="typeCharacter"
      @erase="erase"
      @clear="clearField"
    />

    <button class="btn btn-primary min-h-16 w-full text-xl" :disabled="busy">Get number</button>
  </form>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import type { TranType } from '../queue.types';
import ScreenKeyboard from './ScreenKeyboard.vue';

const props = defineProps<{ type: TranType; error: string; busy: boolean }>();
const emit = defineEmits<{ submit: [details: { memberNo: string; amount: number }] }>();

const memberInput = ref<HTMLInputElement>();
const amountInput = ref<HTMLInputElement>();
const activeField = ref<'member' | 'amount'>('member');
const memberNo = ref('');
const amount = ref('');

onMounted(() => memberInput.value?.focus());

function submit() {
  emit('submit', {
    memberNo: memberNo.value,
    amount: props.type.needsAmount ? Number(amount.value) : 0,
  });
}

/** The field the on-screen keyboard writes to. */
const fields = {
  member: { value: memberNo, input: memberInput, accepts: (text: string) => text.length <= 10 },
  amount: {
    value: amount,
    input: amountInput,
    accepts: (text: string) => /^(\d{1,10}(\.\d{0,2})?)?$/.test(text),
  },
};

/** Replaces the text between two positions and leaves the cursor after it. */
async function edit(start: number, end: number, text: string) {
  const field = fields[activeField.value];
  const next = field.value.value.slice(0, start) + text + field.value.value.slice(end);
  if (!field.accepts(next)) return;
  field.value.value = next;
  await nextTick();
  field.input.value?.focus();
  field.input.value?.setSelectionRange(start + text.length, start + text.length);
}

function selection() {
  const { value, input } = fields[activeField.value];
  const end = value.value.length;
  return { start: input.value?.selectionStart ?? end, end: input.value?.selectionEnd ?? end };
}

function typeCharacter(character: string) {
  const { start, end } = selection();
  void edit(start, end, character);
}

function erase() {
  const { start, end } = selection();
  void edit(start === end ? Math.max(0, start - 1) : start, end, '');
}

const clearField = () => edit(0, fields[activeField.value].value.value.length, '');
</script>
