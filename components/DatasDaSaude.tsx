'use client';

import { useSyncExternalStore } from 'react';
import Image from 'next/image';
import { whatsappCom } from '@/lib/dados';
import { datasDaSaude, datasVisiveis, hojeEmFortaleza } from '@/lib/datas';
import Secao from './Secao';
import { IconeWhatsApp } from './Icones';
import s from './DatasDaSaude.module.css';

/**
 * Datas da saúde: o carrossel do aditivo nº 1 (02/12/2026).
 *
 * É uma fileira que rola para o lado, com encaixe por card. A rolagem não usa
 * JavaScript nem setas: o dedo no celular, a roda ou o trackpad no computador e, pelo
 * teclado, as setas depois de focar a fileira. Com uma data só, é um card.
 *
 * Fica depois dos quatro sinais: quem acabou de se perguntar "é hora de
 * procurar ajuda?" encontra o tema do mês já com a conversa começada.
 *
 * O dia é calculado no navegador (ver lib/datas.ts): o HTML do build sai sem a
 * seção, e ela entra quando há card na janela. Sem nenhum, não aparece.
 */

/** Confere o relógio a cada 30 segundos e quando a aba volta para a frente. */
function acompanharODia(mudou: () => void) {
  const relogio = setInterval(mudou, 30_000);
  document.addEventListener('visibilitychange', mudou);
  return () => {
    clearInterval(relogio);
    document.removeEventListener('visibilitychange', mudou);
  };
}

export default function DatasDaSaude() {
  // No servidor não existe "hoje": null deixa a seção fora do HTML do build.
  const hoje = useSyncExternalStore(acompanharODia, () => hojeEmFortaleza(), () => null);
  const datas = hoje ? datasVisiveis(datasDaSaude, hoje) : [];
  if (datas.length === 0) return null;

  return (
    <Secao id="datas" etiqueta="Datas da saúde" titulo="Uma conversa para cada data" fundo="palha">
      <p className={s.introducao}>
        Nas datas importantes para a saúde mental, uma mensagem do Alexander.
        Se alguma falar com você, o botão abre o WhatsApp com a conversa
        começada, e você muda o que quiser antes de enviar.
      </p>

      <ul
        className={s.fileira}
        // Focável só quando há o que rolar pelo teclado.
        tabIndex={datas.length > 1 ? 0 : undefined}
        aria-label={
          datas.length > 1
            ? 'Datas da saúde. Role para o lado para ver as anteriores.'
            : 'Datas da saúde'
        }
      >
        {datas.map((d) => (
          <li key={d.data} className={s.cartao}>
            <Image
              src={d.imagem}
              alt={d.titulo}
              width={1080}
              height={1350}
              sizes="(max-width: 440px) 82vw, 360px"
              className={s.arte}
            />
            <div className={s.legenda}>
              <p className={s.nome}>{d.nome}</p>
              <p className={s.quando}>{d.quando}</p>
              {/* Repete o texto da arte: no celular ela fica com ~300px e a letra some. */}
              <p className={s.texto}>{d.texto}</p>
              <a
                href={whatsappCom(d.mensagem)}
                target="_blank"
                rel="noopener noreferrer"
                className={s.botao}
              >
                <IconeWhatsApp className={s.icone} />
                <span>Conversar sobre isso</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Secao>
  );
}
