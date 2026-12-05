const Footer = () => {
	return (
		<footer className='py-6 md:px-8 bg-black text-white border-t border-gray-800'>
			<div className='flex flex-col items-center justify-between gap-3'>
				<p className='text-balance text-center text-sm leading-loose text-muted-foreground md:text-left'>
					Built by{" "}
					<a
						href='https://github.com/nkewamoh'
						target='_blank'
						className='font-medium underline underline-offset-4'
					>
						NKEWAMOH ALONZAFOR
					</a>
					. The source code is available on{" "}
					<a
						href='https://github.com/nkewamoh'
						target='_blank'
						rel='noreferrer'
						className='font-medium underline underline-offset-4'
					>
						GitHub
					</a>
					.
				</p>
				<p className='max-w-3xl text-center text-xs text-gray-400'>
					This product uses the TMDB API but is not endorsed or certified by TMDB. Free Classics video and rights
					information are provided by the Internet Archive and item contributors.
				</p>
			</div>
		</footer>
	);
};
export default Footer;
