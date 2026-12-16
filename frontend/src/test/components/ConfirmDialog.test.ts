import { describe, it, expect, vi } from 'vitest';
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

    const dialog = wrapper.find('dialog').element as HTMLDialogElement;
    dialog.showModal = vi.fn(() => {
      Object.defineProperty(dialog, 'open', { value: true, configurable: true });
    });
    dialog.close = vi.fn(() => {
      Object.defineProperty(dialog, 'open', { value: false, configurable: true });
    });

    await wrapper.setProps({ open: true });
    expect(dialog.showModal).toHaveBeenCalledTimes(1);

    await wrapper.find('button.btn-error').trigger('click');
    expect(wrapper.emitted('confirm')).toHaveLength(1);

    await wrapper.find('button.btn-ghost').trigger('click');
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
