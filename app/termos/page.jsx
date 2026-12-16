import Legal from '@/components/Legal';

export const metadata = { title: 'Termos de utilização — doI', description: 'Condições de utilização da plataforma doI.' };

export default function Page() {
  return (
    <Legal titulo="Termos de utilização" atualizado="15 de dezembro de 2026">
      <h2>1. O serviço</h2>
      <p>A doI («Digital Order Interface») é uma plataforma que permite a restaurantes, cafetarias e negócios semelhantes publicar um cardápio digital, receber pedidos dos clientes e acompanhá-los num painel. Ao criar uma conta ou ao usar um cardápio da doI, aceitas estes termos.</p>
      <h2>2. A tua conta</h2>
      <p>És responsável pela veracidade dos dados que indicas, pela guarda da tua palavra-passe e do PIN da cozinha, e por tudo o que é feito com a tua conta. Avisa-nos de imediato se suspeitares de acesso indevido.</p>
      <h2>3. Planos e pagamento</h2>
      <p>O plano Free é gratuito e tem limites (pedidos por dia, produtos, categorias, horário e histórico). Os planos pagos são mensais e ativam-se depois de confirmado o pagamento, por contacto connosco. Se o plano pago expirar, a loja deixa de aceitar novos pedidos; os teus dados continuam disponíveis para consulta. Os preços e limites podem mudar, com aviso prévio razoável.</p>
      <h2>4. Conteúdo e responsabilidade do restaurante</h2>
      <p>O restaurante é responsável pelo cardápio (nomes, preços, ingredientes, fotos), pela preparação e entrega dos pedidos, pelo cumprimento da lei aplicável ao seu negócio e pela relação com os seus clientes. A doI transmite o pedido do cliente ao restaurante; não prepara, entrega nem cobra pedidos.</p>
      <h2>5. Uso aceitável</h2>
      <p>Não podes usar a doI para atividades ilegais, para enviar pedidos falsos ou em massa, para tentar aceder a contas de terceiros, nem para sobrecarregar ou comprometer o serviço. Podemos limitar ou suspender contas que o façam.</p>
      <h2>6. Disponibilidade</h2>
      <p>Esforçamo-nos por manter o serviço disponível, mas não garantimos funcionamento ininterrupto. Pode haver manutenção, falhas de internet ou de fornecedores. Recomendamos ter um plano alternativo para momentos de falha.</p>
      <h2>7. Limitação de responsabilidade</h2>
      <p>Na medida permitida pela lei, a doI não responde por perdas indiretas, lucros cessantes ou por falhas causadas por terceiros (operadoras, alojamento, internet). A responsabilidade total da doI perante ti limita-se ao valor pago nos últimos três meses.</p>
      <h2>8. Encerramento</h2>
      <p>Podes pedir o encerramento da conta a qualquer momento. Podemos encerrar ou suspender contas que violem estes termos. Após o encerramento, os dados são eliminados ou anonimizados num prazo razoável, salvo obrigação legal em contrário.</p>
      <h2>9. Alterações</h2>
      <p>Podemos atualizar estes termos. Quando a alteração for relevante, avisamos no painel ou por email. Continuar a usar a doI depois do aviso significa aceitar a nova versão.</p>
      <h2>10. Contacto</h2>
      <p>Dúvidas sobre estes termos? Fala connosco pelo contacto indicado no painel (separador Restaurante) ou na página de preços.</p>
    </Legal>
  );
}
