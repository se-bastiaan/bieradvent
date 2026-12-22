import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import AppFooter from '@/components/AppFooter.vue';
import { brandConfig } from '@/services/brand';
import { AGPL_LICENSE_URL, DEFAULT_SOURCE_URL } from '@/services/source';

describe('AppFooter.vue', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function mockClipboard(writeText: ReturnType<typeof vi.fn>) {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  }

  it('renders brand name, AGPL-3.0 trigger, and default source link', () => {
    const wrapper = mount(AppFooter);

    expect(wrapper.text()).toContain(brandConfig.name);
    expect(wrapper.find('button[aria-label*="AGPL-3.0"]').exists()).toBe(true);

    const footerLink = wrapper.find(`nav a[href="${DEFAULT_SOURCE_URL}"]`);
    expect(footerLink.exists()).toBe(true);
    expect(footerLink.attributes('target')).toBe('_blank');
    expect(footerLink.attributes('rel')).toBe('noopener noreferrer');
  });

  it('renders a custom sourceUrl and opens the license modal with display URL and AGPL link', async () => {
    const customUrl = 'https://example.org/custom/bieradvent/';
    const wrapper = mount(AppFooter, {
      props: { sourceUrl: customUrl },
    });

    const normalizedUrl = 'https://example.org/custom/bieradvent';
    expect(wrapper.find(`nav a[href="${normalizedUrl}"]`).exists()).toBe(true);

    await wrapper.find('button[aria-label*="AGPL-3.0"]').trigger('click');
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);

    const code = wrapper.find('dialog code');
    expect(code.exists()).toBe(true);
    expect(code.text()).toBe('example.org/custom/bieradvent');
    expect(code.attributes('title')).toBe(normalizedUrl);
    expect(wrapper.find(`dialog a[href="${AGPL_LICENSE_URL}"]`).exists()).toBe(true);
    expect(wrapper.find(`dialog a[href="${normalizedUrl}"]`).exists()).toBe(true);
  });

  it('hides source link and modal location bar when sourceUrl is null', async () => {
    const wrapper = mount(AppFooter, {
      props: { sourceUrl: null },
    });

    expect(wrapper.find('nav a').exists()).toBe(false);

    await wrapper.find('button[aria-label*="AGPL-3.0"]').trigger('click');
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(wrapper.find('dialog code').exists()).toBe(false);
    expect(wrapper.find(`dialog a[href="${AGPL_LICENSE_URL}"]`).exists()).toBe(true);
    expect(wrapper.find('dialog .modal-action button').exists()).toBe(true);
  });

  it('copies the source URL to clipboard and shows inline copied feedback', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);

    const wrapper = mount(AppFooter, {
      props: { sourceUrl: 'https://example.org/team/bieradvent' },
    });

    await wrapper.find('button[aria-label*="AGPL-3.0"]').trigger('click');
    const copyButton = wrapper.find('dialog code + button');
    expect(copyButton.text()).toContain('Kopieer URL');

    await copyButton.trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledWith('https://example.org/team/bieradvent');
    expect(copyButton.text()).toContain('Gekopieerd');

    vi.advanceTimersByTime(2500);
    await flushPromises();
    expect(copyButton.text()).toContain('Kopieer URL');
  });

  it('shows inline error feedback when clipboard copy fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    mockClipboard(writeText);

    const wrapper = mount(AppFooter, {
      props: { sourceUrl: 'https://example.org/team/bieradvent' },
    });

    await wrapper.find('button[aria-label*="AGPL-3.0"]').trigger('click');
    const copyButton = wrapper.find('dialog code + button');

    await copyButton.trigger('click');
    await flushPromises();

    expect(copyButton.text()).toContain('Kopiëren mislukt');
  });
});
