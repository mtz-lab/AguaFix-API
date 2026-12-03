import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('SYSTEM_USER')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'boolean', default: false, name: 'is_notification_enabled' })
  isNotificationEnabled: boolean;

  @Column({ type: 'varchar', name: 'photo_url', nullable: true })
  photoUrl: string | null;
}
