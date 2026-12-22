import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'
import { AppProviders } from '../src/app/AppProviders'
import { createQueryClient } from '../src/lib/queryClient'

const queryClient = createQueryClient()

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story) => (
      <AppProviders queryClient={queryClient}>
        <Story />
      </AppProviders>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
})
