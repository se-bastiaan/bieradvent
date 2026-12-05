import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BlindReviewPrompt from '@/components/BlindReviewPrompt.vue';
import type { ReviewerPreview } from '@/types';

describe('BlindReviewPrompt.vue', () => {
  it('renders lock icon, prompt copy, and empty state when no reviewers yet', () => {
    const wrapper = mount(BlindReviewPrompt);

    expect(wrapper.text()).toContain('Groepsscore is vergrendeld');
    expect(wrapper.text()).toContain('Nog geen beoordelingen — wees de eerste!');
    expect(wrapper.text()).toContain(
      'Schenk je glas in, neem een slok en vul hieronder jouw cijfer in om de meningen te ontgrendelen.',
    );
    expect(wrapper.find('.avatar-group').exists()).toBe(false);
    expect(wrapper.find('svg').exists()).toBe(true);
  });

  it('renders initial avatar group and daisyUI dropdown listing all reviewer names', () => {
    const reviewers: ReviewerPreview[] = [
      { id: 'r1', user: 'u1', userName: 'Aart' },
      { id: 'r2', user: 'u2', userName: 'Bennie' },
      { id: 'r3', user: 'u3', userName: 'Chris' },
    ];

    const wrapper = mount(BlindReviewPrompt, {
      props: { reviewers },
    });

    expect(wrapper.text()).toContain('3 proevers hebben al een cijfer gegeven');
    const avatars = wrapper.findAll('.avatar');
    expect(avatars).toHaveLength(3);
    expect(avatars.map((a) => a.text())).toEqual(['A', 'B', 'C']);

    const dropdown = wrapper.find('.dropdown-content');
    expect(dropdown.exists()).toBe(true);
    expect(dropdown.text()).toContain('Aart, Bennie en Chris');
  });

  it('shows singular label for 1 reviewer, caps avatars at 10 with +N overflow, and lists all names in dropdown', () => {
    const singleWrapper = mount(BlindReviewPrompt, {
      props: {
        reviewers: [{ id: 'r1', user: 'u1', userName: 'Aart' }],
      },
    });
    expect(singleWrapper.text()).toContain('1 proever heeft al een cijfer gegeven');

    const manyReviewers: ReviewerPreview[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `r${idx + 1}`,
      user: `u${idx + 1}`,
      userName: `Proever${idx + 1}`,
    }));

    const manyWrapper = mount(BlindReviewPrompt, {
      props: { reviewers: manyReviewers },
    });

    const avatars = manyWrapper.findAll('.avatar');
    // 10 initial avatars + 1 overflow counter (+2)
    expect(avatars).toHaveLength(11);
    expect(avatars[10].text()).toBe('+2');

    // All 12 names are shown as a plain-text sentence in the dropdown
    const dropdownText = manyWrapper.find('.dropdown-content').text();
    expect(dropdownText).toContain('Proever1, Proever2');
    expect(dropdownText).toContain('Proever11 en Proever12');
    expect(manyWrapper.text()).toContain('12 proevers hebben al een cijfer gegeven');
  });
});
