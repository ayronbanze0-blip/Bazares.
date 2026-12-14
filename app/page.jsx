import Ico, { Logo } from '@/components/Ico';
import Customizer, { demoProduto } from '@/components/Customizer';
import { DEMOS, TIPOS } from '@/lib/demo';
import NavAuth from '@/components/NavAuth';

const FEATS = [
  ['book', 'Cardápio digital', 'Altera preços e pratos em segundos.'], ['sliders', 'Personalização', 'O cliente monta o prato e vê o preço.'],
  ['qr', 'QR Codes por mesa', 'Cada mesa com a sua ligação.'], ['receipt', 'Pedidos em tempo real', 'Do telemóvel do cliente à cozinha.'],
  ['box', 'Gestão de produtos', 'Activa, desactiva e ajusta preços.'], ['chart', 'Estatísticas', 'Vendas e produtos que mais saem.'],
  ['heart', 'Fidelização', 'Pontos por cada compra.'], ['table', 'Mesas', 'Estado de cada mesa num relance.'],
];
const PLANOS = [
  ['Starter', '299', 'Para começar a digitalizar.', ['Cardápio digital', 'QR Code do estabelecimento', 'Gestão de produtos']],
  ['Business', '699', 'Para restaurantes em crescimento.', ['Tudo do Starter', 'Personalização de produtos', 'Pedidos por QR Code e mesas', 'Estatísticas de vendas'], true],
  ['Professional', '1.199', 'Para cadeias e vários espaços.', ['Tudo do Business', 'Vários estabelecimentos', 'Fidelização de clientes']],
];

export default function Home() {
  return (
    <>
      <header className="nav"><div className="wrap">
        <Logo />
        <nav className="links" aria-label="Principal"><a href="#funcionalidades">Funcionalidades</a><a href="#personalizacao">Personalização</a><a href="#demonstracao">Demonstração</a><a href="#precos">Preços</a></nav>
        <NavAuth />
      </div></header>

      <main>
        <section className="hero"><div className="wrap">
          <h1>O teu restaurante. Uma nova experiência.</h1>
          <p className="lead">Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos. Tudo numa única plataforma.</p>
          <div className="cta-row"><a className="btn btn-p" href="/registo">Começar gratuitamente</a><a className="btn btn-g" href="/cardapio?id=demo&mesa=4">Ver cardápio de demonstração</a></div>
          <p className="note">Feito para fast foods, restaurantes, cafetarias, hamburguerias e pizzarias.</p>
        </div></section>

        <section id="funcionalidades"><div className="wrap">
          <h2>Tudo o que o teu restaurante precisa.</h2>
          <div className="grid">{FEATS.map(([i, t, d]) => <div className="fc" key={t}><div className="ib"><Ico n={i} /></div><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div></section>

        <section id="personalizacao"><div className="dark"><div className="wrap">
          <h2>Cada cliente monta o seu prato.</h2>
          <p className="lead">Remove, adiciona e aumenta ingredientes. O preço acompanha cada escolha. Experimenta.</p>
          <Customizer produto={demoProduto} />
        </div></div></section>

        <section id="demonstracao"><div className="wrap">
          <h2>Experimenta um restaurante de demonstração.</h2>
          <p className="lead">Abre o cardápio como cliente, com dados de teste guardados só neste navegador.</p>
          <div className="grid">{DEMOS.map(([id, n, t]) => <a className="fc" key={id} href={`/cardapio?id=${id}&mesa=4`}><span className="badge">{TIPOS[t]}</span><h3 style={{ marginTop: 12 }}>{n}</h3><p>Ver cardápio e personalizar</p></a>)}</div>
        </div></section>

        <section id="como-funciona"><div className="wrap">
          <h2>Em quatro passos.</h2>
          <div className="grid">{[['Cria a conta', 'Regista o restaurante na doI.'], ['Regista os produtos', 'Adiciona pratos, ingredientes e preços.'], ['Recebe cardápio e QR Codes', 'Uma ligação por mesa.'], ['Clientes pedem', 'Os pedidos chegam ao painel.']].map(([t, d], i) => <div className="fc" key={t}><div className="ib">{i + 1}</div><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div></section>

        <section id="precos"><div className="wrap">
          <h2>Planos que crescem contigo.</h2>
          <p className="lead">Preços de lançamento ilustrativos, sujeitos a alteração.</p>
          <div className="plans">{PLANOS.map(([n, p, d, l, hot]) => (
            <div className={`pl${hot ? ' hot' : ''}`} key={n}>
              {hot && <span className="rb">Mais escolhido</span>}
              <h3>{n}</h3><p>{d}</p><div className="price">{p} <small>MT/mês</small></div>
              <ul>{l.map((x) => <li key={x}><Ico n="check" s={20} />{x}</li>)}</ul>
              <a className={`btn ${hot ? 'btn-p' : 'btn-g'}`} href={`/registo?plano=${n}`}>Escolher {n}</a>
            </div>))}</div>
        </div></section>
      </main>

      <footer><div className="wrap"><Logo /><p className="copy">© {new Date().getFullYear()} doI. Todos os direitos reservados. Moçambique.</p></div></footer>
    </>
  );
}
