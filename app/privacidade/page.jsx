import Legal from '@/components/Legal';

export const metadata = { title: 'Política de privacidade — doI', description: 'Que dados a doI recolhe, para que servem e como os protegemos.' };

export default function Page() {
  return (
    <Legal titulo="Política de privacidade" atualizado="15 de dezembro de 2026">
      <h2>1. Que dados recolhemos</h2>
      <p><b>Restaurantes:</b> nome, email, nome do restaurante, tipo de negócio, palavra-passe (guardada apenas de forma cifrada, nunca em texto), cardápio, fotos, configurações e o histórico de pedidos.</p>
      <p><b>Clientes que fazem pedidos:</b> o número de mesa ou ficha que escolhem, os itens, as observações e uma chave aleatória guardada no telemóvel para acompanhar o pedido e evitar duplicados. Não pedimos nome, telefone nem conta ao cliente.</p>
      <p><b>Dados técnicos:</b> o endereço IP é usado de forma temporária, em memória, para limitar abusos (por exemplo, muitos pedidos seguidos). Registamos também erros e pedidos ao servidor (método, rota e tempo de resposta) para manter o serviço estável.</p>
      <h2>2. Para que usamos os dados</h2>
      <p>Para prestar o serviço (mostrar o cardápio, transmitir pedidos, mostrar o painel), para segurança e prevenção de abuso, para suporte e para melhorar a plataforma. Não vendemos dados nem os usamos para publicidade de terceiros.</p>
      <h2>3. Armazenamento no teu dispositivo</h2>
      <p>Usamos o armazenamento local do navegador (não cookies de publicidade) para guardar a sessão do restaurante, o número escolhido, o carrinho e os pedidos em curso do cliente. Podes limpar estes dados nas definições do navegador.</p>
      <h2>4. Com quem partilhamos</h2>
      <p>Os dados são tratados em fornecedores de alojamento e infraestrutura que usamos para operar o serviço. O restaurante vê os pedidos feitos no seu cardápio. Só partilhamos dados com autoridades quando a lei o exigir.</p>
      <h2>5. Quanto tempo guardamos</h2>
      <p>Guardamos os dados da conta enquanto ela existir. O histórico de pedidos visível no painel depende do plano; dados mais antigos podem ser eliminados ou anonimizados. Ao encerrar a conta, eliminamos ou anonimizamos os dados num prazo razoável.</p>
      <h2>6. Os teus direitos</h2>
      <p>Podes pedir acesso, correção ou eliminação dos teus dados, e alterar a tua palavra-passe no painel. Para qualquer pedido, usa o contacto indicado no painel.</p>
      <h2>7. Segurança</h2>
      <p>Usamos ligação cifrada (HTTPS), palavras-passe cifradas, limites contra tentativas abusivas e acesso separado para a cozinha. Nenhum sistema é totalmente imune; se detetarmos um incidente que te afete, avisamos.</p>
      <h2>8. Alterações</h2>
      <p>Podemos atualizar esta política e indicaremos a data no topo da página.</p>
    </Legal>
  );
}
