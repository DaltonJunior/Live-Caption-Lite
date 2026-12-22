# Live Caption Lite

Aplicativo leve que mostra legendas ao vivo, em inglês, do que é falado no microfone e do som do computador. Tudo roda no próprio computador, sem enviar áudio nem texto para a internet.

**Situação:** em desenvolvimento. Por enquanto, o app abre a janela e ainda não transcreve.

## Tecnologias

- TypeScript
- Electron (janela e captura de áudio)
- Vitest, ESLint e Prettier (testes e qualidade do código)

## Como rodar

É preciso ter o Node.js 24 ou mais novo.

```bash
npm install
npm start
```

## Comandos

| Comando             | O que faz                                       |
| ------------------- | ----------------------------------------------- |
| `npm start`         | Compila e abre o app                            |
| `npm test`          | Roda os testes automatizados                    |
| `npm run lint`      | Procura erros e más práticas no código          |
| `npm run formatar`  | Arruma a aparência do código                    |
| `npm run verificar` | Compila e roda todas as conferências de uma vez |

## Arquitetura

O app é um monolito modular: um programa só, dividido em partes com funções separadas.

| Pasta               | Função                                           |
| ------------------- | ------------------------------------------------ |
| `src/principal`     | Abre o app e controla a janela                   |
| `src/ponte`         | Define o que a janela pode pedir ao resto do app |
| `src/janela`        | Tela que o usuário vê                            |
| `src/compartilhado` | Tipos usados por mais de uma parte               |
| `testes`            | Testes automatizados                             |
| `ferramentas`       | Scripts usados só no desenvolvimento             |
