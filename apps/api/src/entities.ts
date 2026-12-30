import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ unique: true }) email!: string;
  @Column() name!: string;
  @Column() passwordHash!: string;
  @Column({ default: 'student' }) role!: 'teacher' | 'student';
  @CreateDateColumn() createdAt!: Date;
}

@Entity('exams')
export class Exam {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() title!: string;
  @Column({ default: 'General' }) subject!: string;
  @Column({ type: 'text', default: '' }) sourceText!: string;
  @Column({ default: 30 }) durationMinutes!: number;
  @Column({ default: 3 }) tabLimit!: number;
  @Column({ default: false }) published!: boolean;
  @Column({ type: 'jsonb', default: () => "'[]'" }) questions!: QuestionData[];
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) teacher!: User;
  @Column() teacherId!: string;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
export type QuestionData = { id: string; prompt: string; options: string[]; answerIndex: number; explanation?: string };

@Entity('attempts')
export class Attempt {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) student!: User;
  @Column() studentId!: string;
  @ManyToOne(() => Exam, { onDelete: 'CASCADE' }) exam!: Exam;
  @Column() examId!: string;
  @Column({ type: 'jsonb', default: () => "'{}'" }) answers!: Record<string, number>;
  @Column({ default: 'in_progress' }) status!: 'in_progress' | 'submitted';
  @Column({ type: 'int', nullable: true }) score!: number | null;
  @Column({ type: 'int', default: 0 }) tabSwitches!: number;
  @Column({ type: 'timestamptz', nullable: true }) submittedAt!: Date | null;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
