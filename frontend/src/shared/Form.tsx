import type { ReactNode } from 'react';
import {
	Alert,
	Button,
	CircularProgress,
	Dialog,
	DialogContent,
	DialogTitle,
	IconButton,
} from '@mui/material';
import { X } from 'lucide-react';
import { useTask, type FormAction } from './useTask';

interface FormProps {
	label: string;
	action: FormAction;
	children: ReactNode;
}

type Task = ReturnType<typeof useTask>

export function Form({ label, action, children, task }: { task: Task } & FormProps) {
	return (
		<form onSubmit={ task.submit(action) }>
			{ children }
			{ task.error && <Alert severity="error">{ task.error }</Alert> }
			<Button type="submit" variant="contained" fullWidth disabled={ task.busy }>
				{ task.busy ? <CircularProgress color="inherit" size={ 20 }/> : label }
			</Button>
		</form>
	);
}

export function PageForm(props: FormProps) {
	const task = useTask();
	return <Form { ...props } task={ task }/>;
}

interface DialogProps extends FormProps {
	title: string;
	onClose: () => void;
	wide?: boolean;
}

export function FormDialog({ title, onClose, wide, ...props }: DialogProps) {
	const task = useTask();

	function close() {
		if (!task.busy) {
			onClose();
		}
	}

	return (
		<Dialog open onClose={ close } fullWidth maxWidth={ wide ? 'sm' : 'xs' }>
			<DialogTitle component="div">
				<h2>{ title }</h2>
				<IconButton aria-label="Закрыть" onClick={ close } disabled={ task.busy }>
					<X size={ 20 }/>
				</IconButton>
			</DialogTitle>
			<DialogContent>
				<Form { ...props } task={ task }/>
			</DialogContent>
		</Dialog>
	);
}
