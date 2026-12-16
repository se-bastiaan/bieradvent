import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import WysiwygEditor from '@/components/WysiwygEditor.vue';

describe('WysiwygEditor.vue', () => {
  it('renders toolbar controls, initializes content, and syncs external modelValue updates', async () => {
    const wrapper = mount(WysiwygEditor, {
      props: {
        modelValue: '<p>Eerste bierverhaal</p>',
      },
    });
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.find('button[title="Vetgedrukt"]').exists()).toBe(true);
    expect(wrapper.find('button[title="Cursief"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Eerste bierverhaal');

    await wrapper.setProps({ modelValue: '<p>Bijgewerkt verhaal</p>' });
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('Bijgewerkt verhaal');

    wrapper.unmount();
  });
});
