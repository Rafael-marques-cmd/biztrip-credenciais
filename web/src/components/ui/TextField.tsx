import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useState } from 'react'
import { styled } from '@/styles/stitches.config'
import { IconButton } from './Button'
import { controlStyles } from './controlStyles'
import { Field, type FieldProps } from './Field'

const Input = styled('input', controlStyles, { variants: { withAction: { true: { paddingRight: 52 } } } })
const Box = styled('div', { position: 'relative' })
const Action = styled('div', { position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' })

type TextFieldProps = FieldProps & Omit<ComponentProps<'input'>, 'required' | 'id'>

export function TextField({ label, required, hint, error, type = 'text', ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  const secret = type === 'password'

  return (
    <Field label={label} required={required} hint={hint} error={error}>
      {(control) => (
        <Box>
          <Input {...props} {...control} type={secret && visible ? 'text' : type} withAction={secret} />
          {secret && (
            <Action>
              <IconButton
                aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label}`}
                onClick={() => setVisible((current) => !current)}
              >
                {visible ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
              </IconButton>
            </Action>
          )}
        </Box>
      )}
    </Field>
  )
}
