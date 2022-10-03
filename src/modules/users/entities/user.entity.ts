import { CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn, Entity, Column } from 'typeorm';

@Entity("users")
export class User{
    @PrimaryGeneratedColumn()
    id: string;

    @Column()
    name: string;

    @Column({
        unique: true,
    })
    email: string;

    @Column()
    password: string;

    @CreateDateColumn({
        type: 'timestamp',
    })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
    })
    updatedAt: Date;
}