/**
 * Datas da saúde (aditivo nº 1 ao contrato MX-0908, 02/12/2026).
 *
 * Cada data entra aqui com antecedência, mas só aparece no site quando duas
 * coisas forem verdade: o Alexander aprovou o texto e a arte (o conteúdo leva
 * o nome dele, cláusula 5) e hoje está dentro da janela da data, no fuso de
 * Fortaleza: das 00h00 do dia até o fim do segundo dia depois dela. Uma campanha
 * mais longa diz o último dia em `ate`.
 *
 * Quem decide é o navegador de quem visita (components/DatasDaSaude.tsx). A
 * página é gerada no build e fica em cache; se a conta fosse feita no servidor,
 * um card vencido continuaria no ar até alguém refazer a página.
 *
 * A arte só entra em public/ no mesmo commit que liga `aprovado`: antes disso
 * ela ficaria aberta para quem adivinhar o endereço.
 *
 * Este arquivo não importa nada do projeto: o teste (scripts/datas.test.mjs)
 * roda direto no Node.
 */
export type DataDaSaude = {
  /** AAAA-MM-DD, o dia em que entra no ar. */
  data: string;
  /** AAAA-MM-DD, o último dia no ar. Sem ele, são os dois dias seguintes à data. */
  ate?: string;
  /** Como a data aparece no card, por extenso. */
  quando: string;
  nome: string;
  titulo: string;
  texto: string;
  /** A arte com o título e o texto já escritos nela (por isso o alt é o texto). */
  imagem: string;
  /** A mensagem que o botão deixa escrita no WhatsApp. */
  mensagem: string;
  /** Só vira true depois do OK do Alexander por escrito. */
  aprovado: boolean;
};

export const datasDaSaude: DataDaSaude[] = [
  {
    data: '2026-12-11',
    quando: '11 de dezembro',
    nome: 'Dia do Engenheiro',
    titulo: 'Prazo, cálculo, obra. E quem cuida de você?',
    texto:
      'Cansaço que não passa no fim de semana, irritação e sono ruim podem ser sinais de esgotamento. Falar sobre isso já é um começo.',
    imagem: '/img/datas/2026-12-11-dia-do-engenheiro.webp',
    mensagem:
      'Olá, Alexander. Vi a mensagem do Dia do Engenheiro no seu site e gostaria de conversar sobre cansaço e esgotamento.',
    aprovado: true,
  },
  {
    data: '2027-01-01',
    // Campanha do mês: fica janeiro inteiro (decisão do Maxwel, 31/12/2026).
    ate: '2027-01-31',
    quando: '1º de janeiro',
    nome: 'Janeiro Branco',
    titulo: 'Cuidar da mente também é começar o ano.',
    texto:
      'Se algo tem pesado, procurar ajuda é um passo de cuidado, não de fraqueza. Falar sobre isso já é um começo.',
    imagem: '/img/datas/2027-01-01-janeiro-branco.webp',
    mensagem:
      'Olá, Alexander. Vi a mensagem do Janeiro Branco no seu site e gostaria de conversar sobre cuidar da minha saúde mental.',
    aprovado: true,
  },
];

/** Hoje no horário de Fortaleza, como AAAA-MM-DD. */
export function hojeEmFortaleza(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(agora);
}

/** O último dia em que o card fica no ar, como AAAA-MM-DD. */
function ultimoDia(d: DataDaSaude): string {
  if (d.ate) return d.ate;
  const fim = new Date(`${d.data}T12:00:00Z`);
  fim.setUTCDate(fim.getUTCDate() + 2);
  return fim.toISOString().slice(0, 10);
}

/** As datas aprovadas que estão na janela, da mais recente para a mais antiga. */
export function datasVisiveis(lista: DataDaSaude[], hoje: string): DataDaSaude[] {
  return lista
    .filter((d) => d.aprovado && d.data <= hoje && hoje <= ultimoDia(d))
    .sort((a, b) => b.data.localeCompare(a.data));
}
