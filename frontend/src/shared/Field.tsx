import { useState, useId, type HTMLInputTypeAttribute } from 'react';
import { IconButton, InputAdornment, OutlinedInput } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';

interface FieldProps {
	name: string;
	label: string;
	placeholder?: string;
	type?: HTMLInputTypeAttribute;
	required?: boolean;
	initial?: string | null;
	autoComplete?: string;
	pattern?: string;
	hint?: string;
	min?: number;
	max?: number;
	mark?: boolean;
}

export function Field({
						  name,
						  label,
						  placeholder,
						  type = 'text',
						  required = true,
						  initial,
						  autoComplete,
						  pattern,
						  hint,
						  min,
						  max = 128,
						  mark = false,
					  }: FieldProps) {
	const id = useId();
	const [show, setShow] = useState(false);
	const password = type === 'password';

	return (
		<div className={ 'field ' + name }>
			<label htmlFor={ id }>
				{ label }
				{ mark && required && <span> *</span> }
			</label>
			<OutlinedInput
				fullWidth
				id={ id }
				name={ name }
				type={ show ? 'text' : type }
				required={ required }
				placeholder={ placeholder }
				defaultValue={ initial ?? '' }
				autoComplete={ autoComplete }
				inputProps={ {
					pattern,
					title: hint,
					minLength: min,
					maxLength: max,
					inputMode: name === 'code' ? 'numeric' : undefined,
				} }
				endAdornment={
					password && (
						<InputAdornment position="end">
							<IconButton
								aria-label={ show ? 'Скрыть пароль' : 'Показать пароль' }
								onClick={ () => setShow(!show) }
								edge="end"
							>
								{ show ? <EyeOff size={ 19 }/> : <Eye size={ 19 }/> }
							</IconButton>
						</InputAdornment>
					)
				}
			/>
			{ hint && <small>{ hint }</small> }
		</div>
	);
}
