import Head from "next/head";
import TransactionsTable from "./transactions";

export default function Home() {
  return (
    <>
      <Head>
        <title>AI Budget</title>
      </Head>
      <main className="p-8">
        <TransactionsTable />
      </main>
    </>
  );
}
