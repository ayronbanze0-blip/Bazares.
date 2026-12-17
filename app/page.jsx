import Ico, { Logo } from '@/components/Ico';
import BurgerDemo from '@/components/BurgerDemo';
import DashPreview from '@/components/DashPreview';
import NavMenu from '@/components/NavMenu';
import { PAGAMENTO, wa } from '@/lib/config';
import Link from 'next/link';
import { DEMOS, TIPOS, demoProduto } from '@/lib/demo';
import Preview from '@/components/preview/Preview';
import NavAuth from '@/components/NavAuth';

const FEATS = [
  ['book', 'Cardápio digital', 'Altera preços e pratos em segundos.'], ['sliders', 'Personalização', 'O cliente monta o prato e vê o preço.'],
  ['qr', 'QR Code único', 'Um só QR; o cliente escolhe o seu número.'], ['receipt', 'Pedidos em tempo real', 'Do telemóvel do cliente à cozinha.'],
  ['image', 'Fotos e edição de pratos', 'Fotos, preços e ingredientes ao teu ritmo.'], ['chart', 'Estatísticas', 'Vendas e produtos que mais saem.'],
  ['clock', 'Pedidos atrasados', 'Vê o que está há demasiado tempo à espera.'], ['search', 'Histórico', 'Pesquisa pedidos já entregues.'],
];
const PLANOS = [
  ['Free', '0', 'Para experimentar.', ['1 QR Code permanente', '5 pedidos por dia', '5 produtos · 1 categoria', 'Só das 9h às 12h', 'Histórico de 1 dia']],
  ['Básico', '399', 'Para usar todos os dias.', ['40 pedidos por dia', '25 produtos · 5 categorias', 'Horário personalizado (até 12h)', 'Vendas por dia', 'Acesso da cozinha com PIN', 'Histórico de 7 dias']],
  ['Pro', '699', 'Operação completa.', ['Pedidos e produtos ilimitados', 'Funcionamento 24 horas', 'Pausar pedidos', 'Estatísticas por hora e mais vendidos', 'Exportar vendas em CSV', 'Histórico ilimitado'], true],
];

export default function Home() {
  return (
    <>
      <header className="nav"><div className="wrap">
        <Logo />
        <NavMenu />
        <NavAuth />
      </div></header>

      <main id="conteudo">
        <section className="hero"><div className="wrap hero-g"><div>
          <span className="eyebrow"><i />Digital Order Interface</span>
          <h1>O teu restaurante. <span className="r">Uma nova experiência.</span></h1>
          <p className="lead">Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos. Tudo numa única plataforma.</p>
          <div className="cta-row"><Link className="btn btn-p" href="/registo">Começar gratuitamente</Link><Link className="btn btn-g" href="/cardapio?id=demo&mesa=4">Ver cardápio de demonstração</Link></div>
          <p className="note">Feito para fast foods, restaurantes, cafetarias, hamburguerias e pizzarias.</p>
          <ol className="flow" aria-label="Do cliente à cozinha">{['Chegou', 'Escaneou', 'Escolheu', 'Pediu', 'Pronto', 'Comeu'].map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
        <div className="phone" aria-hidden="true">
          <div className="ph-top"><b>Burger Casa</b><small>Nº 4</small></div>
          <div className="ph-stage"><Preview ings={demoProduto.ings.map((g) => ({ ...g, qty: g.id === 'carne' ? 2 : g.id === 'queijo' ? 2 : g.qty }))} estilo="burger" /></div>
          <div className="ph-body">
            <div className="ph-row"><span>Hambúrguer completo</span><b>160 MT</b></div>
            <div className="ph-row"><small>+1 Carne · +1 Queijo</small></div>
            <div className="ph-tot"><small>Total</small><b>160 MT</b></div>
            <div className="ph-btn">Concluir</div>
          </div>
        </div></div></section>

        <section id="restaurantes"><div className="wrap">
          <h2>Do papel ao pedido, sem fricção.</h2>
          <p className="lead">O que atrasa o serviço hoje, e como a doI resolve.</p>
          <div className="split">{[
            ['Cardápios em papel', 'Impressões caras, preços desatualizados.', 'Um cardápio digital que alteras em segundos.'],
            ['Pedidos com erros', 'Pedidos anotados à mão e mal interpretados.', 'O cliente escolhe e o pedido chega completo à cozinha.'],
            ['Sem dados do negócio', 'Não se sabe o que vende mais, nem quando.', 'Vendas e produtos populares num painel simples.'],
          ].map(([t, x, ok]) => <div className="pcard" key={t}><h3>{t}</h3><span className="x">{x}</span><span className="ok"><Ico n="check" s={20} />{ok}</span></div>)}</div>
        </div></section>

        <section id="funcionalidades"><div className="wrap">
          <h2>Tudo o que o teu restaurante precisa.</h2>
          <div className="grid">{FEATS.map(([i, t, d]) => <div className="fc" key={t}><div className="ib"><Ico n={i} /></div><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div></section>

        <section id="personalizacao"><div className="wrap">
          <h2>Cada cliente monta o seu prato.</h2>
          <p className="lead">Remove, adiciona e aumenta ingredientes. O preço acompanha cada escolha. Experimenta.</p>
          <BurgerDemo />
          <p className="demo-note">Preços e ingredientes de demonstração. Cada restaurante define os seus.</p>
        </div></section>

        <section id="demonstracao"><div className="wrap">
          <h2>Experimenta um restaurante de demonstração.</h2>
          <p className="lead">Abre o cardápio como cliente, com dados de teste guardados só neste navegador.</p>
          <div className="grid">{DEMOS.map(([id, n, t]) => <Link className="fc" key={id} href={`/cardapio?id=${id}&mesa=4`}><span className="badge">{TIPOS[t]}</span><h3 style={{ marginTop: 12 }}>{n}</h3><p>Ver cardápio e personalizar</p></Link>)}</div>
        </div></section>

        <section id="como-funciona"><div className="wrap">
          <h2>Em quatro passos.</h2>
          <div className="grid">{[['Cria a conta', 'Regista o restaurante na doI.'], ['Regista os produtos', 'Adiciona pratos, ingredientes e preços.'], ['Recebe o teu QR Code', 'Um só QR para todo o restaurante.'], ['Clientes pedem', 'Os pedidos chegam ao painel.']].map(([t, d], i) => <div className="fc" key={t}><div className="ib">{i + 1}</div><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div></section>

        <section id="painel"><div className="wrap">
          <h2>O teu dia, num só painel.</h2>
          <p className="lead">Pedidos ao vivo, cozinha em tablet, vendas e produtos que mais saem.</p>
          <div className="cta-row"><Link className="btn btn-p" href="/registo">Criar conta gratuita</Link><Link className="btn btn-g" href="/cardapio?id=burger-casa">Ver o cardápio do cliente</Link></div>
          <DashPreview />
        </div></section>

        <section id="precos"><div className="wrap">
          <h2>Planos que crescem contigo.</h2>
          <p className="lead">Começa grátis. Para um plano pago, pagas para o número {PAGAMENTO}, geras o teu código no painel e envia-lo com o comprovativo por WhatsApp.</p>
          <div className="plans">{PLANOS.map(([n, p, d, l, hot]) => (
            <div className={`pl${hot ? ' hot' : ''}`} key={n}>
              {hot && <span className="rb">Mais escolhido</span>}
              <h3>{n}</h3><p>{d}</p><div className="price">{p} <small>MT/mês</small></div>
              <ul>{l.map((x) => <li key={x}><Ico n="check" s={20} />{x}</li>)}</ul>
              <Link className={`btn ${hot ? 'btn-p' : 'btn-g'}`} href={n === 'Free' ? '/registo' : `/registo?plano=${encodeURIComponent(n)}`}>{n === 'Free' ? 'Começar grátis' : `Escolher ${n}`}</Link>
            </div>))}</div>
          <p className="lead" style={{ marginTop: 28 }}>Precisas de várias filiais ou de ajuda para começar? {wa('Olá! Quero saber mais sobre o doI para o meu restaurante.') ? <a className="ul" href={wa('Olá! Quero saber mais sobre o doI para o meu restaurante.')} target="_blank" rel="noopener noreferrer">Fala connosco no WhatsApp</a> : <Link className="ul" href="/registo">Cria a conta e fala connosco no painel</Link>}.</p>
        </div></section>
        <section id="perguntas"><div className="wrap faq"><h2>Perguntas frequentes</h2>
          {[['O cliente precisa de instalar uma app?', 'Não. Lê o QR Code e o cardápio abre no browser do telemóvel.'],
            ['O cliente precisa de criar conta?', 'Não. Só o dono do restaurante cria conta.'],
            ['Preciso de um QR Code por mesa?', 'Não. Há um só QR Code por restaurante; o cliente escolhe o seu número ao pedir.'],
            ['Como pago um plano?', 'Escolhes o pacote no painel, pagas, geras o teu código e envia-lo por WhatsApp com o comprovativo. O plano é activado depois da confirmação.'],
            ['O que se pode fazer no plano Free?', 'Serve para testar: até 5 pedidos por dia e 5 produtos.'],
            ['E se o plano expirar?', 'A loja deixa de aceitar pedidos até renovares. Os teus dados continuam guardados.']].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div></section>

        <section style={{ paddingTop: 24 }}><div className="cta"><div className="wrap">
          <h2>O próximo passo do teu restaurante começa aqui.</h2>
          <p>Cria a conta grátis e configura o teu cardápio em minutos. Sem instalar nada.</p>
          <Link className="btn" href="/registo">Começar com a doI</Link>
        </div></div></section>
      </main>

      <footer><div className="wrap">
        <div className="fg">
          <div><Logo claro /><p style={{ marginTop: 10, maxWidth: '34ch', fontSize: 'var(--fs-md)' }}>Digital Order Interface: pedidos digitais para restaurantes, da mesa à cozinha.</p></div>
          <div><h4>Sobre a doI</h4><ul><li><a href="#restaurantes">Para restaurantes</a></li><li><a href="#como-funciona">Como funciona</a></li><li><a href="#precos">Preços</a></li></ul></div>
          <div><h4>Funcionalidades</h4><ul><li><a href="#funcionalidades">Cardápio e pedidos</a></li><li><a href="#personalizacao">Personalização</a></li><li><a href="#painel">Painel</a></li><li><Link href="/cardapio?id=demo">Cardápio de demonstração</Link></li></ul></div>
          <div><h4>Conta</h4><ul><li><Link href="/registo">Criar conta</Link></li><li><Link href="/login">Entrar</Link></li><li><Link href="/termos">Termos de utilização</Link></li><li><Link href="/privacidade">Privacidade</Link></li></ul></div>
        </div>
        <p className="copy">© 2026 doI. Todos os direitos reservados. Moçambique.</p>
      </div></footer>
    </>
  );
}
