import { Faixa, Lugares, Manifesto, TresHoras } from './Secoes1'
import { Compra, NevoaTexto, Quiz } from './Secoes2'
import { Faq, Final, Prova, Rodape } from './Secoes3'

export default function Abaixo() {
  return (
    <>
      <Faixa />
      <Manifesto />
      <Lugares />
      <TresHoras />
      <Quiz />
      <NevoaTexto />
      <Compra />
      <Prova />
      <Faq />
      <Final />
      <Rodape />
    </>
  )
}
