'use client';
import { useState } from 'react';
import { Badge, BentoGrid, BottomSheet, Button, Dialog, Dropdown, IconButton, InfoCard, Input, InteractiveCard, MetricCard, NavBar, OrderCard, PricingCard, ProductCard, Progress, ProgressSteps, QuickAction, SearchBar, Segmented, Selector, Stepper, Tabs, Toggle, useToasts } from './index';

// Pré-visualização interna da biblioteca (rota /kit, fora do sitemap e sem indexação).
const agora = Date.now();
export default function Demo() {
  const [q, setQ] = useState(''); const [on, setOn] = useState(true); const [n, setN] = useState(1);
  const [tab, setTab] = useState('a'); const [seg, setSeg] = useState('7'); const [nav, setNav] = useState('pedidos');
  const [dlg, setDlg] = useState(false); const [sheet, setSheet] = useState(false); const [load, setLoad] = useState(false);
  const [avisar, toast] = useToasts();
  const guardar = () => { setLoad(true); setTimeout(() => { setLoad(false); avisar('Alterações guardadas.', 'ok'); }, 1200); };
  return (
    <main id="conteudo" className="wrap k-demo">
      <header><h1>Componentes doI</h1><p className="lead">Todos partilham os tokens de design e têm estados hover, active, focus e disabled.</p></header>

      <section><h2>Botões</h2>
        <div className="k-row"><Button>Principal</Button><Button variant="dark">Escuro</Button><Button variant="outline">Contorno</Button><Button variant="ghost">Subtil</Button><Button variant="danger" icon="trash">Remover</Button></div>
        <div className="k-row"><Button size="sm" icon="plus">Pequeno</Button><Button size="lg" iconRight="arrow">Grande</Button><Button loading={load} onClick={guardar}>Guardar</Button><Button disabled>Desativado</Button><IconButton icon="bell" label="Avisos" badge={3} /><IconButton icon="out" label="Sair" variant="dark" /></div>
      </section>

      <section><h2>Campos</h2>
        <div className="k-cols">
          <Input label="Nome do restaurante" placeholder="Ex.: Casa do Burger" hint="Aparece no cardápio." />
          <Input label="Telefone" icon="chevron" defaultValue="84 000" erro="Número incompleto." />
          <Selector label="Categoria" options={[{ value: 'h', label: 'Hamburgaria' }, { value: 'p', label: 'Pizzaria' }]} />
          <SearchBar value={q} onChange={setQ} placeholder="Pesquisar no cardápio" />
        </div>
        <Toggle checked={on} onChange={setOn}>Aceitar pedidos</Toggle>
        <div className="k-row"><Stepper value={n} onChange={setN} remover label="Quantidade" /><Dropdown trigger="Ações" items={[{ label: 'Editar', icon: 'note' }, { label: 'Eliminar', icon: 'trash', perigo: true }]} /></div>
      </section>

      <section><h2>Navegação</h2>
        <Tabs items={[{ id: 'a', label: 'Pedidos', badge: 2 }, { id: 'b', label: 'Cardápio' }, { id: 'c', label: 'Estatísticas' }]} value={tab} onChange={setTab} />
        <Segmented items={[{ id: '7', label: '7 dias' }, { id: '30', label: '30 dias' }, { id: '90', label: '90 dias' }]} value={seg} onChange={setSeg} label="Período" />
        <NavBar items={[{ id: 'inicio', label: 'Início', icon: 'home' }, { id: 'pedidos', label: 'Pedidos', icon: 'receipt', badge: 4 }, { id: 'menu', label: 'Cardápio', icon: 'book' }, { id: 'perfil', label: 'Perfil', icon: 'user' }]} value={nav} onChange={setNav} />
      </section>

      <section><h2>Cartões</h2>
        <BentoGrid>
          <MetricCard className="k-span-2" tone="dark" label="Vendas hoje" valor="12 450 MT" delta={12} hint="vs. ontem" icon="chart" serie={[3, 5, 4, 8, 7, 11, 12]} />
          <MetricCard label="Pedidos" valor="38" delta={-4} icon="receipt" />
          <MetricCard label="Tempo médio" valor="11 min" hint="Meta: 10 min" icon="clock" />
          <InteractiveCard className="k-span-2" href="#" icon="receipt" titulo="Pedidos pendentes" texto="4 a aguardar" badge={4} />
          <QuickAction icon="plus" label="Novo prato" tone="brand" /><QuickAction icon="qr" label="QR Codes" /><QuickAction icon="chef" label="Cozinha" badge={2} /><QuickAction icon="sliders" label="Definições" />
        </BentoGrid>
        <InfoCard tone="warn" titulo="Configuração em falta" acao={<Button size="sm" variant="outline">Completar</Button>}>Adiciona o horário para abrir o cardápio ao público.</InfoCard>
      </section>

      <section><h2>Produto</h2>
        <div className="k-prod-grid">
          <ProductCard nome="Hambúrguer da Casa" descricao="Carne 180 g, queijo, alface, tomate e molho especial." preco={320} destaque="Mais pedido" personalizavel onAdd={() => avisar('Abrir personalizador', 'info')} />
          <ProductCard nome="Sumo natural" descricao="Laranja ou maracujá." preco={90} qty={n} onQty={setN} />
          <ProductCard nome="Pizza Margherita" preco={450} esgotado />
          <ProductCard nome="Batata frita" preco={120} onAdd={() => avisar('Adicionado ao pedido.', 'ok')} />
        </div>
      </section>

      <section><h2>Pedidos (cozinha)</h2>
        <div className="k-cols">
          <OrderCard numero={42} mesa={7} criadoEm={agora - 3 * 6e4} itens={[{ qty: 2, nome: 'Hambúrguer da Casa', mods: ['Sem cebola', '+ Queijo'] }, { qty: 1, nome: 'Sumo natural' }]} acoes={<Button>Começar</Button>} />
          <OrderCard numero={41} mesa={3} estado="preparar" criadoEm={agora - 13 * 6e4} itens={[{ qty: 1, nome: 'Pizza Margherita' }]} nota="Alergia a frutos secos" acoes={<Button variant="dark">Pronto</Button>} />
          <OrderCard numero={40} mesa={1} estado="preparar" criadoEm={agora - 24 * 6e4} itens={[{ qty: 3, nome: 'Batata frita' }]} acoes={<Button variant="dark">Pronto</Button>} />
        </div>
        <ProgressSteps etapas={['Recebido', 'A preparar', 'Pronto', 'Entregue']} atual={1} />
        <Progress value={64} label="Utilização do plano" />
        <div className="k-row"><Badge>Neutro</Badge><Badge tone="brand" dot>Novo</Badge><Badge tone="ok">Pronto</Badge><Badge tone="warn">Atenção</Badge><Badge tone="dark">Pro</Badge></div>
      </section>

      <section><h2>Planos</h2>
        <div className="k-cols"><PricingCard nome="Starter" preco={299} itens={['1 restaurante', 'Cardápio digital', 'QR Codes']} atual /><PricingCard nome="Business" preco={699} destaque itens={['Pedidos em tempo real', 'Estatísticas', 'Personalizador']} /></div>
      </section>

      <section><h2>Janelas e avisos</h2>
        <div className="k-row"><Button variant="outline" onClick={() => setDlg(true)}>Diálogo</Button><Button variant="outline" onClick={() => setSheet(true)}>Folha inferior</Button><Button variant="outline" onClick={() => avisar('Algo correu mal. Tenta de novo.', 'erro')}>Aviso de erro</Button></div>
      </section>

      <Dialog aberto={dlg} onClose={() => setDlg(false)} titulo="Eliminar prato?" descricao="Esta ação não pode ser desfeita." footer={<><Button variant="outline" onClick={() => setDlg(false)}>Voltar</Button><Button variant="danger" onClick={() => setDlg(false)}>Eliminar</Button></>} />
      <BottomSheet aberto={sheet} onClose={() => setSheet(false)} titulo="O teu pedido" footer={<Button block onClick={() => setSheet(false)}>Confirmar pedido</Button>}><p>Arrasta a pega para baixo para fechar.</p></BottomSheet>
      {toast}
    </main>
  );
}
