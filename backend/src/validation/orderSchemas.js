const { z } = require('zod');

const STATUSES = ['Pending', 'In Progress', 'Completed'];

const createOrderSchema = z.object({
  productName: z
    .string({ required_error: 'Product name is required' })
    .trim()
    .min(1, 'Product name is required')
    .max(200, 'Product name must be at most 200 characters'),
  quantity: z
    .number({
      required_error: 'Quantity is required',
      invalid_type_error: 'Quantity must be a number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be a positive number'),
  dueDate: z
    .string({ required_error: 'Due date is required' })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Due date must be a valid date',
    })
    .refine(
      (val) => {
        const due = new Date(val);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        due.setHours(0, 0, 0, 0);
        return due >= today;
      },
      { message: 'Due date must be today or in the future' }
    ),
});

const updateStatusSchema = z.object({
  status: z.enum(STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${STATUSES.join(', ')}`,
    }),
  }),
});

module.exports = {
  createOrderSchema,
  updateStatusSchema,
  STATUSES,
};
