// The GitHub app shows these repos, in this order. Stars, language and dates come live from the GitHub API;
// the values here are only used if GitHub can't be reached. Descriptions are written from each repo's README and files.
export const githubUser = 'guruvikra';

export type PickedRepo = { name: string; desc: string; lang: string; stars: number; pushed: string };

export const pickedRepos: PickedRepo[] = [
  { name: 'email-mcp-server', desc: 'An MCP server that lets AI assistants send email. Node.js, the MCP SDK and Nodemailer, over stdio or HTTP.', lang: 'JavaScript', stars: 0, pushed: '2025-10-11T13:47:56Z' },
  { name: 'mcp_chatbot-clickhouse-', desc: 'A chatbot that answers questions from ClickHouse data through its own MCP server and client.', lang: 'Python', stars: 1, pushed: '2025-07-04T20:32:33Z' },
  { name: 'LLM-Powered-File-Assistant', desc: 'A command-line AI assistant for your files: read, search and write .txt, .pdf and .docx with local Ollama models. Private, no API costs.', lang: 'Python', stars: 0, pushed: '2026-04-26T19:24:01Z' },
  { name: 'RAG-Application', desc: 'Ask to My PDF: upload a PDF and ask questions about it. LangChain, FAISS, OpenAI and Streamlit.', lang: 'Python', stars: 0, pushed: '2025-02-01T11:18:34Z' },
  { name: 'langgraph', desc: 'LangGraph agents: a simple agent, graphs, human-in-the-loop and an approval agent.', lang: 'Python', stars: 0, pushed: '2025-05-02T18:06:58Z' },
  { name: 'Time-series-forecasting', desc: 'A forecasting server built on the Toto time-series model.', lang: 'Python', stars: 2, pushed: '2025-08-09T14:11:15Z' },
  { name: 'lazy-express-package', desc: 'A CLI that scaffolds an Express.js project with a best-practice structure in seconds.', lang: 'JavaScript', stars: 1, pushed: '2025-05-23T13:59:21Z' },
  { name: 'MLops_pipeline', desc: 'An end-to-end MLOps pipeline with DVC: versioned data, parameters, experiments and DVC Live tracking.', lang: 'Jupyter Notebook', stars: 1, pushed: '2025-04-01T04:38:56Z' },
];

/** Shown if the GitHub profile can't be fetched. */
export const githubFallback = { avatar: 'https://avatars.githubusercontent.com/u/123621190?v=4', location: 'Chennai', followers: 6, publicRepos: 39 };
