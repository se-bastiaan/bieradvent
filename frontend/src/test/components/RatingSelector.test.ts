import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import RatingSelector from '@/components/RatingSelector.vue';
import CommunityScoreCard from '@/components/CommunityScoreCard.vue';

describe('RatingSelector.vue', () => {
  it('maps boundary scores to unified labels and omits emoji from aria-valuetext', async () => {
    const wrapper = mount(RatingSelector, { props: { modelValue: 1.0 } });
    const slider = wrapper.find('#beer-score-slider');

    expect(wrapper.text()).toContain('Niet te drinken, is net Heineken');
    expect(slider.attributes('aria-valuetext')).toBe(
      '1.0 van 10 — Niet te drinken, is net Heineken',
    );

    await wrapper.setProps({ modelValue: 5.5 });
    expect(wrapper.text()).toContain('Aardig, maar blijft niet hangen');

    await wrapper.setProps({ modelValue: 5.0 });
    expect(wrapper.text()).toContain('Gemiddeld, niet heel bijzonder');

    await wrapper.setProps({ modelValue: 9.5 });
    expect(wrapper.text()).toContain('Legendarisch, hier wil ik een krat van');
    expect(slider.attributes('aria-valuetext')).toBe(
      '9.5 van 10 — Legendarisch, hier wil ik een krat van',
    );
  });
});

describe('CommunityScoreCard.vue', () => {
  it('distinguishes empty, positive, lukewarm, and low community averages', async () => {
    const baseStats = { beerId: 'b1', scoreDistribution: {} };
    const wrapper = mount(CommunityScoreCard, {
      props: { stats: { ...baseStats, averageScore: 0, totalReviews: 0 } },
    });
    expect(wrapper.text()).toContain('Nog geen beoordelingen');

    await wrapper.setProps({ stats: { ...baseStats, averageScore: 9.2, totalReviews: 5 } });
    expect(wrapper.text()).toContain('Topfavoriet van de groep');

    await wrapper.setProps({ stats: { ...baseStats, averageScore: 5.2, totalReviews: 5 } });
    expect(wrapper.text()).toContain('Niet ieders favoriet');

    await wrapper.setProps({ stats: { ...baseStats, averageScore: 2.0, totalReviews: 5 } });
    expect(wrapper.text()).toContain('Valt tegen bij de groep');
    expect(wrapper.text()).not.toContain('Wisselende meningen');
  });
});
