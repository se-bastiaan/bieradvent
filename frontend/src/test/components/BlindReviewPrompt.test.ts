import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BlindReviewPrompt from '@/components/BlindReviewPrompt.vue';

describe('BlindReviewPrompt.vue', () => {
  it('renders lock icon and explanation of fair-play blind rating rule', () => {
    const wrapper = mount(BlindReviewPrompt);

    expect(wrapper.text()).toContain('Groepsscore is vergrendeld');
    expect(wrapper.text()).toContain(
      'Om beïnvloeding te voorkomen en het proeven 100% eerlijk te houden',
    );
    expect(wrapper.text()).toContain('eigen review en score');
    expect(wrapper.find('svg').exists()).toBe(true);
  });
});
