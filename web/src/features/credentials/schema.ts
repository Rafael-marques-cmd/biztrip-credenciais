import * as yup from 'yup'
export interface Param {
  uuid: string
  title: string
  input_type: string
  required: boolean
}
const isHttpUrl = (v: string) => URL.canParse(v) && /^https?:\/\//i.test(v)
const rules: Record<string, (s: yup.StringSchema) => yup.StringSchema> = {
  email: (s) => s.email('Informe um e-mail válido.'),
  url: (s) => s.test('http-url', 'Informe uma URL válida (http ou https).', (v) => !v || isHttpUrl(v)),
  number: (s) => s.matches(/^-?\d+(\.\d+)?$/, { message: 'Informe um número válido.', excludeEmptyString: true }),
}
export function buildSchema(params: Param[]) {
  const shape = Object.fromEntries(
    params.map((p) => {
      let f: yup.StringSchema = yup.string().trim()
      f = rules[p.input_type]?.(f) ?? f
      return [p.uuid, p.required ? f.required(`${p.title} é obrigatório.`) : f]
    }),
  )
  return yup.object({
    description: yup
      .string()
      .trim()
      .required('Informe o nome da credencial.')
      .max(255, 'Use no máximo 255 caracteres.'),
    service_type: yup.string().required('Selecione o tipo de serviço.'),
    values: yup.object(shape),
  })
}
