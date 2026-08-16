import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EntityDialog from './EntityDialog'

describe('EntityDialog', () => {
  it('keeps typed values when parent rerenders with fresh props', () => {
    const { rerender } = render(
      <EntityDialog
        open
        title="Create child"
        initialName=""
        initialCaption=""
        initialType="APPLICATION"
        initialAttributes={{}}
        allowedTypes={['APPLICATION']}
        onClose={() => {}}
        onSave={() => {}}
      />
    )

    const nameInput = screen.getByLabelText('Name')
    fireEvent.change(nameInput, { target: { value: 'Payroll App' } })

    expect((nameInput as HTMLInputElement).value).toBe('Payroll App')

    rerender(
      <EntityDialog
        open
        title="Create child"
        initialName=""
        initialCaption=""
        initialType="APPLICATION"
        initialAttributes={{}}
        allowedTypes={['APPLICATION']}
        onClose={() => {}}
        onSave={() => {}}
      />
    )

    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Payroll App')
  })
})
