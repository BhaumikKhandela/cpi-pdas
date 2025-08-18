import {
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { test, expect, describe, beforeAll } from "bun:test";
import { LiteSVM } from "litesvm";

describe("Create pda from client", () => {
  let litesvm: LiteSVM;
  let pda: PublicKey;
  let bump: number;
  let programId: PublicKey;
  let payer: Keypair;

  beforeAll(async () => {
    litesvm = new LiteSVM();

    programId = PublicKey.unique();

    payer = Keypair.generate();

    litesvm.addProgramFromFile(programId, "./pda-cpi.so");
    litesvm.airdrop(payer.publicKey, BigInt(LAMPORTS_PER_SOL * 10));
    [pda, bump] = PublicKey.findProgramAddressSync(
      [payer.publicKey.toBuffer(), Buffer.from("user")],
      programId
    );

    let ix = new TransactionInstruction({
      keys: [
        {
          pubkey: pda,
          isSigner: false,
          isWritable: true,
        },
        {
          pubkey: payer.publicKey,
          isSigner: true,
          isWritable: true,
        },
        {
          pubkey: SystemProgram.programId,
          isSigner: false,
          isWritable: false,
        },
      ],
      programId,
      data: Buffer.from(""),
    });

    const recentBlockhash = await litesvm.latestBlockhash();

    const tx = new Transaction();
    tx.add(ix);
    tx.recentBlockhash = recentBlockhash;
    tx.sign(payer);
    let res = litesvm.sendTransaction(tx);
    console.log(res.toString());
  });

  test("should create pda", async () => {
    const balance = await litesvm.getBalance(pda);
    console.log(balance);
    expect(Number(balance)).toBeGreaterThan(0);
    expect(Number(balance)).toBe(LAMPORTS_PER_SOL);
  });
});
