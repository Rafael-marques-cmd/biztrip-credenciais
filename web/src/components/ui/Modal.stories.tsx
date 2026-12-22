import preview from '../../../.storybook/preview'
import { Button } from './Button'
import { ConfirmDialog, Modal } from './Modal'
import { ModalBody, ModalFooter } from './modalLayout'

const meta = preview.meta({
  title: 'UI/Modal',
  component: Modal,
  args: { title: 'Nova credencial', onClose: () => {}, children: null },
})

export const Default = meta.story({
  render: (args) => (
    <Modal {...args}>
      <ModalBody>Conteúdo com rolagem própria.</ModalBody>
      <ModalFooter>
        <Button variant="secondary">Cancelar</Button>
        <Button>Adicionar</Button>
      </ModalFooter>
    </Modal>
  ),
})
export const Confirm = meta.story({
  render: () => (
    <ConfirmDialog
      open
      title={'Inativar "Conta principal"?'}
      description="As integrações que usam esta credencial deixarão de funcionar até ela ser ativada de novo."
      confirmLabel="Inativar"
      onConfirm={() => {}}
      onCancel={() => {}}
    />
  ),
})
