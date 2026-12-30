# Cadastro de Usuário

[![Licença MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Formulário para cadastrar usuários e ver os registros em uma tabela, direto no navegador.

Status: projeto de estudo, uso local. Os registros ficam só no navegador.

## Demonstração

![Formulário preenchido com dados fictícios e usuários cadastrados na tabela](docs/demo.svg)

## Funcionalidades

- Cadastrar usuário com dados cadastrais, endereço e e-mail.
- Formatar CPF, RG, telefones e CEP enquanto digita.
- Conferir se as senhas coincidem antes de salvar.
- Listar os usuários cadastrados em tabela, com contador de registros.
- Excluir registro com confirmação.
- Guardar os registros no armazenamento local do navegador, sem servidor nem banco de dados.

## Pré-requisitos

- Git, para clonar o repositório.
- Um navegador atual. É um site estático: não precisa instalar nada nem subir servidor.

## Como executar

```bash
git clone https://github.com/iammpedri1/Cadastro-de-Usuario.git
cd Cadastro-de-Usuario
```

Depois, abra o arquivo `Site Formulário/form.html` no navegador.

## Uso

Preencha o formulário (por exemplo, Maria Exemplo, maria@exemplo.com) e clique em Enviar. O registro aparece na tabela "Usuários cadastrados" e continua lá ao recarregar a página.

## Contribuição

Sugestões e correções são bem-vindas: abra uma issue ou envie um pull request.

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
