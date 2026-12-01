<script setup>
import { reactive, ref } from 'vue'
import { useOrdersStore } from '../stores/orders'

const orders = useOrdersStore()
const submitting = ref(false)
const successMessage = ref('')
const formError = ref('')

function defaultDueDate() {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

const form = reactive({
  productName: '',
  quantity: 1,
  dueDate: defaultDueDate(),
})

async function onSubmit() {
  formError.value = ''
  successMessage.value = ''
  submitting.value = true

  try {
    const created = await orders.createOrder({
      productName: form.productName.trim(),
      quantity: Number(form.quantity),
      dueDate: form.dueDate,
    })
    successMessage.value = `Created order for ${created.productName}`
    form.productName = ''
    form.quantity = 1
    form.dueDate = defaultDueDate()
  } catch (err) {
    if (err.details?.length) {
      formError.value = err.details.map((d) => d.message).join('. ')
    } else {
      formError.value = err.message || 'Could not create order'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="panel" aria-labelledby="create-order-heading">
    <h2 id="create-order-heading">Create production order</h2>
    <p class="panel__lede">
      Add a new manufacturing order. Priority is calculated from quantity and due date.
    </p>

    <form class="order-form" @submit.prevent="onSubmit" novalidate>
      <div class="order-form__grid">
        <div class="field">
          <label for="productName">Product name</label>
          <input
            id="productName"
            v-model="form.productName"
            type="text"
            name="productName"
            required
            aria-required="true"
            maxlength="200"
            placeholder="e.g. Aluminum Housing A12"
          />
        </div>

        <div class="field">
          <label for="quantity">Quantity</label>
          <input
            id="quantity"
            v-model.number="form.quantity"
            type="number"
            name="quantity"
            min="1"
            step="1"
            required
            aria-required="true"
            aria-describedby="quantity-hint"
          />
          <span id="quantity-hint" class="field__hint">Must be a positive integer</span>
        </div>

        <div class="field">
          <label for="dueDate">Due date</label>
          <input
            id="dueDate"
            v-model="form.dueDate"
            type="date"
            name="dueDate"
            required
            aria-required="true"
          />
        </div>
      </div>

      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      <p v-if="successMessage" class="form-success" role="status">{{ successMessage }}</p>

      <button
        type="submit"
        class="btn btn--primary"
        :disabled="submitting"
        :aria-busy="submitting"
      >
        {{ submitting ? 'Creating…' : 'Create order' }}
      </button>
    </form>
  </section>
</template>
