use solana_program::{account_info::{next_account_info, AccountInfo}, entrypoint::ProgramResult, native_token::LAMPORTS_PER_SOL, program::invoke_signed, pubkey::Pubkey, system_instruction::create_account};
use solana_program::entrypoint;

entrypoint!(process_instruction);

pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8]

) -> ProgramResult {

    let mut iter = accounts.iter();
    let pda = next_account_info(&mut iter)?;
    let user_account = next_account_info(&mut iter)?;
    let system_program = next_account_info(&mut iter)?;

    let seed = &[user_account.key.as_ref(), b"user"];

    let (pda_pubkey, bump) = Pubkey::find_program_address(seed, program_id);

    if pda_pubkey != *pda.key {
        return Err(solana_program::program_error::ProgramError::InvalidArgument);
    }

    let signer_seeds = &[
        user_account.key.as_ref(),
        b"user",
        &[bump]
    ];

    let ix = create_account(user_account.key, pda.key, LAMPORTS_PER_SOL, 8, program_id);

    invoke_signed(&ix, &[user_account.clone(), pda.clone(), system_program.clone()], &[signer_seeds])?;

    Ok(())
}