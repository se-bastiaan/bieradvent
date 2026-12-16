import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

describe('ConfirmDialog.vue', () => {
  it('calls showModal/close on open prop changes and emits confirm/cancel', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: {
        open: false,
        title: 'Bevestigen',
        message: 'Weet je het zeker?',
        confirmLabel: 'Ja',
        cancelLabel: 'Nee',
      },
    });

    await wrapper.setProps({ open: true });
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);

    await wrapper.find('button.btn-error').trigger('click');
    expect(wrapper.emitted('confirm')).toHaveLength(1);

    await wrapper.find('button.btn-ghost').trigger('click');
    expect(HTMLDialogElement.prototype.close).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
